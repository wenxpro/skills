import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const JARGON = [
  '降本增效', '赋能', '抓手', '底层逻辑', '顶层设计', '全链路', '组合拳',
  '结构性机会', '关键命题', '认知跃迁', '价值锚点', '体验飞轮', '坚实底座',
];

const CONTEXT_JARGON = [
  '生态位', '颗粒度', '方法论', '闭环', '新赛道', '新引擎',
];

const MODEL_MARKERS = [
  '更微妙的是', '还有一层', '值得注意的是', '需要指出的是', '总而言之',
  '综上所述', '换句话说', '不难发现', '从某种意义上说', '在当今这个',
  '随着时代的发展', '随着科技的发展', '未来可期', '星辰大海',
];

const PIVOT_RULES = [
  { name: '不是而是', pattern: /不是[^。！？!?\n]{0,60}而是/g },
  { name: '并非而是', pattern: /并非[^。！？!?\n]{0,60}而是/g },
  { name: '看似实则', pattern: /(?:看似|表面上?|看起来)[^。！？!?\n]{0,50}(?:实则|实际上?|实际)/g },
  { name: '真正的是', pattern: /真正[^。！？!?\n]{0,24}(?:是|在于)/g },
  { name: '重要的是', pattern: /[^，。；\n]{2,16}(?:并不)?重要[，,](?:更|真正)?重要的?(?:是|在于)/g },
  { name: '不只是也是', pattern: /不只是[^。！？!?\n]{0,40}(?:也是|更是)/g },
];

const METAPHORS = [
  '浪潮', '航船', '灯塔', '罗盘', '钥匙', '桥梁', '引擎', '赛道', '风口',
  '土壤', '种子', '萌芽', '坍塌', '洪流', '拼图', '经纬', '脉络', '锚点',
  '星海', '破局', '困局', '新局', '变局', '棋局',
];

function issue(severity, rule, message, text, index = 0) {
  const safeIndex = Math.max(0, Math.min(index, text.length));
  const lineStart = text.lastIndexOf('\n', safeIndex - 1) + 1;
  const lineEnd = text.indexOf('\n', safeIndex);
  const line = text.slice(lineStart, lineEnd === -1 ? text.length : lineEnd).trim();
  return {
    severity,
    rule,
    message,
    line: text.slice(0, safeIndex).split('\n').length,
    excerpt: line.length > 120 ? `${line.slice(0, 117)}...` : line,
    index: safeIndex,
  };
}

function applyRanges(text, ranges) {
  const chars = text.split('');
  for (const [start, end] of ranges) {
    for (let index = start; index < end; index += 1) {
      if (chars[index] !== '\n') chars[index] = ' ';
    }
  }
  return chars.join('');
}

function nonProseRanges(text) {
  const lines = text.split('\n');
  const offsets = [];
  let offset = 0;
  for (const line of lines) {
    offsets.push(offset);
    offset += line.length + 1;
  }

  const ranges = [];
  const maskLines = (start, end) => {
    if (start <= end) ranges.push([offsets[start], offsets[end] + lines[end].length]);
  };
  const tableSeparator = (line) => /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(line);

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const markdownLine = line.replace(/^(?: {0,3}>[ \t]?)+/, '');
    const fence = markdownLine.match(/^ {0,3}(`{3,}|~{3,})/);
    if (fence) {
      const start = index;
      const marker = fence[1][0];
      const size = fence[1].length;
      index += 1;
      while (index < lines.length && !new RegExp(`^ {0,3}${marker}{${size},}\\s*$`).test(lines[index].replace(/^(?: {0,3}>[ \t]?)+/, ''))) index += 1;
      maskLines(start, Math.min(index, lines.length - 1));
      continue;
    }
    if (/^(?: {4}|\t)/.test(line)) {
      maskLines(index, index);
      continue;
    }
    if (index + 1 < lines.length && /^ {0,3}(?:=+|-+)\s*$/.test(lines[index + 1])) {
      maskLines(index, index + 1);
      index += 1;
      continue;
    }
    if (line.includes('|') && (tableSeparator(lines[index + 1] ?? '') || tableSeparator(lines[index - 1] ?? ''))) {
      const start = index;
      while (index + 1 < lines.length && lines[index + 1].includes('|')) index += 1;
      maskLines(start, index);
    }
  }

  const frontmatter = text.match(/^---\n[\s\S]*?\n---(?:\n|$)/);
  if (frontmatter) ranges.push([0, frontmatter[0].length]);
  for (const match of text.matchAll(/<!--[\s\S]*?(?:-->|$)|`[^`\n]+`/g)) ranges.push([match.index, match.index + match[0].length]);
  return ranges;
}

function quoteRanges(text) {
  return [...text.matchAll(/“[^”]*”|‘[^’]*’|「[^」]*」|"[^"\n]*"|(?<![A-Za-z0-9])'(?=\S)[^'\n]*?(?<=\S)'(?![A-Za-z0-9])/g)]
    .map((match) => [match.index, match.index + match[0].length]);
}

function isStructuralLine(line) {
  const trimmed = line.trim().replace(/\s+/g, ' ');
  if (/^#{1,6}\s/.test(trimmed)) return true;
  if (/^\[\^[^\]]+\]:/.test(trimmed)) return true;
  if (!/^(?:(?:[-*+]|\d+[.)])\s+|>\s*)/.test(trimmed)) return false;
  const body = trimmed.replace(/^(?:[-*+]|\d+[.)])\s+/, '').replace(/^>\s*/, '');
  const label = body.match(/^([^：:]{1,24})[：:]/);
  return Boolean(label && !/(?:问题|原因|以下|如下|包括|分为|分别是)/.test(label[1]));
}

function isStructuralParagraph(paragraph) {
  const firstLine = paragraph.split('\n')[0].trim();
  return isStructuralLine(firstLine);
}

function addMatches(errors, text, rule, message, patterns) {
  for (const { name, pattern } of patterns) {
    pattern.lastIndex = 0;
    for (const match of text.matchAll(pattern)) {
      errors.push(issue('error', rule, `${message}：${name}`, text, match.index));
    }
  }
}

function checkColons(errors, text) {
  for (let index = 0; index < text.length; index += 1) {
    const symbol = text[index];
    if (symbol !== '：' && symbol !== ':') continue;

    const lineStart = text.lastIndexOf('\n', index - 1) + 1;
    const lineEnd = text.indexOf('\n', index);
    const end = lineEnd === -1 ? text.length : lineEnd;
    const line = text.slice(lineStart, end);
    if (isStructuralLine(line)) continue;
    const before = line.slice(0, index - lineStart).trimEnd();
    const after = line.slice(index - lineStart + 1).trimStart();

    if (!after) continue;
    if (/^[“”‘’「」"']/.test(after)) continue;
    if (/https?$/i.test(before) && after.startsWith('//')) continue;
    if (/\d$/.test(before) && /^\d/.test(after)) continue;
    if (/^[ \t]*(?:[-*]\s*)?["']?[A-Za-z_][\w.-]*["']?$/.test(before)) continue;

    errors.push(issue('error', 'prompt-colon', '冒号只用于引出直接原话，或属于时间、比例、网址、代码和机器字段', text, index));
  }
}

function sentences(paragraph) {
  return paragraph.match(/[^。！？!?]+[。！？!?]?/g)?.map((item) => item.trim()).filter(Boolean) ?? [];
}

function sentenceLength(sentence) {
  return sentence.replace(/[\s，。！？、；：,.!?;:“”‘’"'（）()《》【】\[\]—-]/g, '').length;
}

function opener(sentence, size = 2) {
  return sentence.replace(/^[#>\s*\-\d.]+/, '').slice(0, size);
}

function checkRhythm(warnings, text) {
  const paragraphs = text.split(/\n\s*\n+/).map((item) => item.trim()).filter((item) => item && !isStructuralParagraph(item));
  const allSentences = paragraphs.flatMap(sentences);

  if (allSentences.length >= 3) {
    const lengths = allSentences.map(sentenceLength).filter((length) => length > 0);
    const mean = lengths.reduce((sum, length) => sum + length, 0) / lengths.length;
    const variance = lengths.reduce((sum, length) => sum + (length - mean) ** 2, 0) / lengths.length;
    const cv = mean === 0 ? 0 : Math.sqrt(variance) / mean;
    if (cv < 0.18) {
      warnings.push(issue('warning', 'sentence-rhythm', `句长过于均匀，变异系数 ${cv.toFixed(2)}；拆开或合并部分句子`, text));
    }
  }

  for (const paragraph of paragraphs) {
    const items = sentences(paragraph);
    if (items.length < 3) continue;
    let run = 1;
    for (let index = 1; index < items.length; index += 1) {
      if (opener(items[index]) === opener(items[index - 1])) run += 1;
      else run = 1;
      if (run === 3) {
        warnings.push(issue('warning', 'parallel-structure', '连续三句使用相同开头，保留两句后改写第三句', text, text.indexOf(paragraph)));
        break;
      }
    }
  }

  let openerRun = [];
  for (const paragraph of paragraphs) {
    const items = sentences(paragraph);
    const key = items.length >= 1 ? opener(items[0]) : null;
    if (key && openerRun.at(-1)?.key === key) openerRun.push({ key, paragraph });
    else if (key) openerRun = [{ key, paragraph }];
    else openerRun = [];
    if (openerRun.length >= 2) {
      warnings.push(issue('warning', 'paragraph-opener', `连续两段都以“${openerRun.at(-1).key}”开头，调整主语或段落顺序`, text, text.indexOf(openerRun[0].paragraph)));
      openerRun = [];
    }
  }

  const single = paragraphs.filter((paragraph) => sentences(paragraph).length === 1).length;
  if (paragraphs.length >= 4 && single / paragraphs.length >= 0.5) {
    warnings.push(issue('warning', 'single-sentence-paragraphs', '单句段占比偏高；把缺少停顿理由的段落合并', text));
  }

  const found = METAPHORS.filter((word) => text.includes(word));
  if (found.length >= 4) {
    warnings.push(issue('warning', 'metaphor-cluster', `借喻词密集：${found.join('、')}；改成实际事物`, text, text.indexOf(found[0])));
  }
}

const SOFTWARE_SOURCES = '基准测试|性能测试|压测|测试记录|监控数据|运行日志|错误日志|调用链|统计口径|测量方法|对照实验|A/B测试|样本量';
const GAME_SOURCES = '试玩记录|观察记录|测试记录|访谈记录|问卷数据|录像|试玩者记录|参与者记录';

function isNegated(paragraph, index) {
  const before = paragraph.slice(Math.max(0, index - 18), index);
  return /(?:没有|尚未|未建立|未进行|未开展|未招募|缺失|缺少|无)\s*$/.test(before)
    || /(?:没有|尚未|未建立|未进行|未开展|未招募|缺失|缺少)[^，。；]{0,8}$/.test(before);
}

function hasSoftwareEvidence(paragraph) {
  if (/(?:测试环境|测量方法|统计口径|数据来源|样本量)(?:为|是|采用|保持|与|\d)/.test(paragraph)) return true;
  const sourcePattern = new RegExp(SOFTWARE_SOURCES, 'g');
  for (const match of paragraph.matchAll(sourcePattern)) {
    const after = paragraph.slice(match.index + match[0].length);
    if (isNegated(paragraph, match.index) || /^\s*(?:尚未|没有|未建立|未进行|未开展|未招募|缺失|缺少)/.test(after)) continue;
    const context = paragraph.slice(Math.max(0, match.index - 8), match.index + match[0].length + 45);
    if (/根据/.test(paragraph.slice(Math.max(0, match.index - 8), match.index))
      || /(?:显示|表明|记录|测得|发现|达到|降低|提升|减少|提高)/.test(context)) return true;
  }
  return false;
}

function hasGameEvidence(paragraph) {
  if (/测试版本(?:为|是|采用|\d|v)/i.test(paragraph)) return true;
  if (/(?:样本量|参与者|试玩者|玩家)(?:为|是|共|有)?\s*\d+\s*(?:名|位|个)/.test(paragraph)
    || /\d+\s*(?:名|位|个)\s*(?:参与者|试玩者|玩家)/.test(paragraph)) return true;
  const sourcePattern = new RegExp(GAME_SOURCES, 'g');
  for (const match of paragraph.matchAll(sourcePattern)) {
    const after = paragraph.slice(match.index + match[0].length);
    if (isNegated(paragraph, match.index) || /^\s*(?:尚未|没有|未建立|未进行|未开展|未招募|缺失|缺少)/.test(after)) continue;
    const context = paragraph.slice(Math.max(0, match.index - 8), match.index + match[0].length + 45);
    if (/根据/.test(paragraph.slice(Math.max(0, match.index - 8), match.index))
      || /(?:显示|表明|记录|发现|反馈)/.test(context)) return true;
  }
  return false;
}

function checkDomainEvidence(warnings, text) {
  const paragraphs = text.split(/\n\s*\n+/).map((item) => item.trim()).filter((item) => item && !isStructuralParagraph(item));
  const percentage = /\d+(?:\.\d+)?\s*[%％]/;
  const quantifiedEffect = /\d+(?:\.\d+)?\s*(?:倍|毫秒|ms|秒|分钟|小时|天|周|个月)/i;
  const effectWord = /响应时间|延迟|吞吐|性能|成本|效率|转化率|成功率|提升|降低|减少|提高|改善|优化/;
  const qualitativeEffect = /(?:响应时间|延迟|吞吐|性能|成本|效率|转化率|成功率|操作|系统|错误率|稳定性|可靠性|可用性|维护成本)[^。！？!?\n]{0,24}(?:提升|降低|减少|提高|改善|优化|更直观|更稳定|更快|更好|更低|下降)/;
  const gameClaim = /玩家(?:普遍|通常|总是|都)?(?:认为|觉得|表示|反馈|喜欢|热爱)|试玩(?:者|玩家)?(?:普遍|都)|试玩反馈|测试反馈|好评如潮|停不下来|上瘾|爱不释手|市场证明|爆款|(?:战斗|节奏|操作|体验|画面|手感|难度)[^。！？!?\n]{0,24}(?:更爽|更流畅|更直观|更有趣|更有深度|更好玩|更合理|更容易上手)/;

  for (const paragraph of paragraphs) {
    const softwareClaim = (percentage.test(paragraph) && effectWord.test(paragraph))
      || (quantifiedEffect.test(paragraph) && effectWord.test(paragraph))
      || qualitativeEffect.test(paragraph);
    if (softwareClaim && !hasSoftwareEvidence(paragraph)) {
      warnings.push(issue('warning', 'software-evidence', '软件效果或数字附近没有口径、基线或测量来源', text, text.indexOf(paragraph)));
    }
    if (gameClaim.test(paragraph) && !hasGameEvidence(paragraph)) {
      warnings.push(issue('warning', 'game-evidence', '玩家反馈或体验结论附近没有样本、版本或观察记录', text, text.indexOf(paragraph)));
    }
  }
}

export function analyzeText(input) {
  const original = input.replace(/\r\n?/g, '\n');
  const text = applyRanges(original, nonProseRanges(original));
  const quotes = quoteRanges(text);
  const proseText = applyRanges(text, quotes);
  const colonRanges = quotes.flatMap(([start, end]) => {
    const ranges = [];
    for (let index = start; index < end; index += 1) {
      if (text[index] === '：' || text[index] === ':') ranges.push([index, index + 1]);
    }
    return ranges;
  });
  const colonText = applyRanges(text, colonRanges);
  const errors = [];
  const warnings = [];

  addMatches(errors, proseText, 'pivot', '翻案句需要改成直接判断并补依据', PIVOT_RULES);
  addMatches(errors, proseText, 'em-dash', '正文不使用破折号', [{ name: '破折号', pattern: /[—–―]/g }]);
  addMatches(errors, proseText, 'jargon', '模型黑话需要替换成具体动作或结果', JARGON.map((word) => ({ name: word, pattern: new RegExp(word, 'g') })));
  addMatches(errors, proseText, 'model-marker', '删除模型路标或空壳表达', MODEL_MARKERS.map((word) => ({ name: word, pattern: new RegExp(word, 'g') })));
  addMatches(errors, proseText, 'template-title', '标题写具体对象或问题，不用空壳', [
    { name: '空壳标题', pattern: /(?:^|\n)#{1,6}\s*(?:浅谈|论|关于[^\n]{0,40}(?:一些)?思考)/g },
  ]);
  addMatches(errors, proseText, 'template-close', '结尾不重复摘要，也不发空泛号召', [
    { name: '空泛号召', pattern: /让我们[^。！？!?\n]{0,24}(?:吧|行动起来)/g },
  ]);

  for (const word of CONTEXT_JARGON) {
    if (proseText.includes(word)) {
      warnings.push(issue('warning', 'context-jargon', `“${word}”在部分软件语境中是正常术语；若只是套话，改成具体动作或结果`, proseText, proseText.indexOf(word)));
    }
  }

  checkColons(errors, colonText);
  checkRhythm(warnings, proseText);
  checkDomainEvidence(warnings, proseText);

  const originalLines = original.split('\n');
  for (const item of [...errors, ...warnings]) {
    const line = originalLines[item.line - 1]?.trim() ?? '';
    item.excerpt = line.length > 120 ? `${line.slice(0, 117)}...` : line;
  }

  const paragraphs = text.split(/\n\s*\n+/).map((item) => item.trim()).filter(Boolean);
  const allSentences = paragraphs.flatMap(sentences);
  const lengths = allSentences.map(sentenceLength).filter((length) => length > 0);
  const mean = lengths.length ? lengths.reduce((sum, length) => sum + length, 0) / lengths.length : 0;
  const variance = lengths.length ? lengths.reduce((sum, length) => sum + (length - mean) ** 2, 0) / lengths.length : 0;

  return {
    stats: {
      chineseCharacters: (original.match(/[\u3400-\u9fff]/g) ?? []).length,
      characters: original.length,
      sentences: allSentences.length,
      paragraphs: paragraphs.length,
      sentenceLengthCV: mean === 0 ? 0 : Number((Math.sqrt(variance) / mean).toFixed(2)),
    },
    errors,
    warnings,
  };
}

function printHuman(result, source) {
  console.log(`${source}：硬性错误 ${result.errors.length}，提醒 ${result.warnings.length}`);
  console.log(`汉字 ${result.stats.chineseCharacters}，句子 ${result.stats.sentences}，段落 ${result.stats.paragraphs}，句长变异系数 ${result.stats.sentenceLengthCV}`);
  for (const item of [...result.errors, ...result.warnings]) {
    const label = item.severity === 'error' ? '必须修' : '建议修';
    console.log(`[${label}] 第 ${item.line} 行 ${item.rule}：${item.message}`);
    console.log(`  ${item.excerpt}`);
  }
}

function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const file = args.find((arg) => !arg.startsWith('--') && arg !== '-');

  if (!file && process.stdin.isTTY) {
    console.error('用法：node scripts/check-prose.mjs [--json] <稿件路径>；也可从标准输入读取。');
    process.exitCode = 2;
    return;
  }

  let input;
  let source = '标准输入';
  try {
    input = file ? readFileSync(file, 'utf8') : readFileSync(0, 'utf8');
    if (file) source = file;
  } catch (error) {
    console.error(`无法读取稿件：${error.message}`);
    process.exitCode = 2;
    return;
  }

  const result = analyzeText(input);
  if (json) console.log(JSON.stringify(result, null, 2));
  else printHuman(result, source);
  if (result.errors.length > 0) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
