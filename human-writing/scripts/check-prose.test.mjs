import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeText } from './check-prose.mjs';

const scriptPath = fileURLToPath(new URL('./check-prose.mjs', import.meta.url));

function ruleIds(issues, kind) {
  return issues.filter((issue) => issue.severity === kind).map((issue) => issue.rule);
}

test('clean Chinese prose has no hard errors', () => {
  const result = analyzeText('他把结果写进文档。下周一，团队按这份文档重跑测试。');
  assert.equal(result.errors.length, 0);
});

test('detects pivot rhetoric, em dash, jargon and model markers', () => {
  const result = analyzeText('团队缺的不是工具，而是信任——这套方案能赋能所有人。更微妙的是，闭环已经形成。');
  const rules = ruleIds(result.errors, 'error');
  assert.ok(rules.includes('pivot'));
  assert.ok(rules.includes('em-dash'));
  assert.ok(rules.includes('jargon'));
  assert.ok(rules.includes('model-marker'));
});

test('allows colons before direct quotes, times, ratios and URLs', () => {
  const result = analyzeText('他说：“先修测试。”会议定在 09:30。比例是 3:2。文档地址是 https://example.com/docs。');
  assert.equal(result.errors.filter((issue) => issue.rule === 'prompt-colon').length, 0);
});

test('flags prompt colon that does not introduce a direct quote', () => {
  const samples = ['当前有三个问题：进度、质量、成本。', '结论：先修测试。'];
  for (const sample of samples) assert.ok(ruleIds(analyzeText(sample).errors, 'error').includes('prompt-colon'));
});

test('ignores fenced code blocks', () => {
  const result = analyzeText('```yaml\nname: demo\nretries: 3\n```\n这段配置可以运行。');
  assert.equal(result.errors.length, 0);
});

test('ignores Markdown structure when checking prompt colons', () => {
  const markdown = `---
name: demo
description: 示例：用于检查
---

# 项目：说明

| 字段 | 值 |
|---|---|
| 名称 | 示例 |

- 分类：软件
- 状态：进行中

> 说明：这是引用块。

正常正文。`;
  const result = analyzeText(markdown);
  assert.equal(result.errors.filter((issue) => issue.rule === 'prompt-colon').length, 0);
});

test('ignores borderless tables, Setext headings and unclosed or indented code', () => {
  const markdown = `项目：说明
===

字段 | 值
--- | ---
名称 | 示例：数据

\`\`\`yaml
name: demo

    说明：缩进代码
`;
  const result = analyzeText(markdown);
  assert.equal(result.errors.length, 0);
});

test('still checks prompt colons in list and quote prose', () => {
  const result = analyzeText('- 当前有三个问题：进度、质量。\n\n> 当前有三个问题：进度、质量。');
  assert.equal(result.errors.filter((issue) => issue.rule === 'prompt-colon').length, 2);
});

test('does not check prompt colons inside list labels without sentence punctuation', () => {
  const result = analyzeText('- 当前有三个问题：进度、质量\n\n> 当前有三个问题：进度、质量');
  assert.equal(result.errors.filter((issue) => issue.rule === 'prompt-colon').length, 2);
});

test('does not use direct quotes for evidence warnings', () => {
  const result = analyzeText('报告原话是“响应时间降低了 40%，玩家普遍认为战斗很爽。”');
  assert.equal(result.warnings.filter((issue) => issue.rule === 'software-evidence' || issue.rule === 'game-evidence').length, 0);
});

test('ignores quoted blockquote fences and single-column tables', () => {
  const samples = [
    '> ```\n> 这套方案能赋能团队。\n> ```',
    '|说明|\n|---|\n|这套方案能赋能团队。|',
  ];
  for (const sample of samples) assert.equal(analyzeText(sample).errors.length, 0);
});

test('does not mistake apostrophes in English contractions for quotes', () => {
  const result = analyzeText("don't 使用这套方案：它赋能团队，because it isn't 可靠。");
  assert.ok(result.errors.some((issue) => issue.rule === 'prompt-colon'));
  assert.ok(result.errors.some((issue) => issue.rule === 'jargon'));
});

test('does not flag the repository README', () => {
  const readme = readFileSync(new URL('../../README.md', import.meta.url), 'utf8');
  const result = analyzeText(readme);
  assert.equal(result.errors.length, 0);
});

test('does not apply style hard rules inside direct quotes', () => {
  const result = analyzeText('他说：“这套方案能赋能团队，不是替换人工，而是减少重复劳动。”');
  assert.equal(result.errors.length, 0);
});

test('does not check colons inside direct quotes', () => {
  const samples = [
    '他说：“当前有三个问题：进度、质量。”',
    '她回答：「先看日志：连接数已经到顶。」',
    "He said: 'Check the config: retries are exhausted.'",
  ];
  for (const sample of samples) {
    assert.equal(analyzeText(sample).errors.length, 0);
  }
});

test('does not use quoted paragraphs for rhythm warnings', () => {
  const result = analyzeText('“团队完成了修改。”\n\n“团队重跑了测试。”\n\n“团队记录了结果。”');
  assert.equal(result.warnings.filter((issue) => issue.rule === 'paragraph-opener').length, 0);
  assert.equal(result.warnings.filter((issue) => issue.rule === 'sentence-rhythm').length, 0);
});

test('treats ambiguous software terms as warnings rather than hard errors', () => {
  const result = analyzeText('颗粒度更细，闭环已经形成。');
  assert.equal(result.errors.filter((issue) => issue.rule === 'jargon').length, 0);
  assert.ok(result.warnings.some((issue) => issue.rule === 'context-jargon'));
});

test('warns on three consecutive parallel sentences', () => {
  const result = analyzeText('我们修改了配置。我们重跑了测试。我们记录了结果。');
  assert.ok(ruleIds(result.warnings, 'warning').includes('parallel-structure'));
});

test('warns when sentence lengths are too uniform', () => {
  const result = analyzeText('今天完成了接口修改。明天准备进行回归测试。后天需要更新相关文档。');
  assert.ok(ruleIds(result.warnings, 'warning').includes('sentence-rhythm'));
});

test('warns on repeated paragraph openers', () => {
  const result = analyzeText('团队发现连接数达到上限。团队随后限制并发。团队最后补充了监控。\n\n团队确认问题已经消失。团队把步骤写进文档。');
  assert.ok(ruleIds(result.warnings, 'warning').includes('paragraph-opener'));
});

test('warns on two consecutive single-sentence paragraphs with the same opener', () => {
  const result = analyzeText('团队发现连接数达到上限。\n\n团队随后限制并发。');
  assert.ok(ruleIds(result.warnings, 'warning').includes('paragraph-opener'));
});

test('warns on software metrics without evidence markers', () => {
  const result = analyzeText('优化后响应时间降低了 40%。这个结果值得继续投入。');
  assert.ok(ruleIds(result.warnings, 'warning').includes('software-evidence'));
});

test('warns on qualitative software claims without evidence markers', () => {
  const result = analyzeText('优化后响应时间明显降低。这个结果值得继续投入。');
  assert.ok(ruleIds(result.warnings, 'warning').includes('software-evidence'));
});

test('does not treat a plain duration as a software effect claim', () => {
  const result = analyzeText('项目持续了三个月，团队每周开一次评审会。');
  assert.equal(result.warnings.filter((issue) => issue.rule === 'software-evidence').length, 0);
});

test('accepts software metrics with evidence markers nearby', () => {
  const result = analyzeText('根据十月的基准测试，优化后响应时间降低了 40%。测试环境与生产配置一致。');
  assert.equal(result.warnings.filter((issue) => issue.rule === 'software-evidence').length, 0);
});

test('warns on game feedback claims without evidence markers', () => {
  const result = analyzeText('玩家普遍认为战斗很爽，游戏让人停不下来。');
  assert.ok(ruleIds(result.warnings, 'warning').includes('game-evidence'));
});

test('accepts game feedback claims with evidence markers nearby', () => {
  const result = analyzeText('根据本周六名试玩者的记录，四名玩家主动重打了第三关。');
  assert.equal(result.warnings.filter((issue) => issue.rule === 'game-evidence').length, 0);
});

test('does not accept generic evidence words as substantive support', () => {
  const game = analyzeText('测试反馈良好，玩家普遍喜欢这套战斗。');
  const software = analyzeText('根据玩家反馈，这套战斗很好玩。');
  assert.ok(game.warnings.some((issue) => issue.rule === 'game-evidence'));
  assert.ok(software.warnings.some((issue) => issue.rule === 'game-evidence'));
});

test('warns on profile experience claims without substantive evidence', () => {
  const software = analyzeText('新版本操作更直观，系统更稳定，错误率下降。');
  const game = analyzeText('调整后战斗更爽，节奏更流畅，玩家更容易上手。');
  assert.ok(software.warnings.some((issue) => issue.rule === 'software-evidence'));
  assert.ok(game.warnings.some((issue) => issue.rule === 'game-evidence'));
});

test('does not accept generic report wording as substantive evidence', () => {
  const samples = [
    '根据报告，响应时间降低了 40%。',
    '报告显示性能提升了 40%。',
  ];
  for (const sample of samples) {
    assert.ok(analyzeText(sample).warnings.some((issue) => issue.rule === 'software-evidence'));
  }
});

test('does not accept negated or missing evidence as support', () => {
  const samples = [
    '没有日志，系统稳定性显著提升。',
    '参与者尚未招募，玩家普遍喜欢这套战斗。',
    '根据尚未完成的基准测试，性能提升了 40%。',
    '基准测试尚未建立，性能提升了40%。',
    '测试3次，性能提升了40%。',
  ];
  for (const sample of samples) {
    assert.ok(analyzeText(sample).warnings.length > 0);
  }
});

test('warns on generic playtest feedback claims', () => {
  const result = analyzeText('试玩反馈良好。');
  assert.ok(result.warnings.some((issue) => issue.rule === 'game-evidence'));
});

test('does not treat a non-effect percentage as a software claim', () => {
  const result = analyzeText('商店页首周折扣为 50%。');
  assert.equal(result.warnings.filter((issue) => issue.rule === 'software-evidence').length, 0);
});

test('CLI supports stdin, JSON output and a failing exit code', () => {
  const child = spawnSync(process.execPath, [scriptPath, '--json'], {
    input: '这套方案能赋能团队。',
    encoding: 'utf8',
  });
  assert.equal(child.status, 1);
  const payload = JSON.parse(child.stdout);
  assert.ok(payload.errors.some((issue) => issue.rule === 'jargon'));
});

test('CLI returns zero for clean input', () => {
  const child = spawnSync(process.execPath, [scriptPath, '--json'], {
    input: '先修测试，再发布。',
    encoding: 'utf8',
  });
  assert.equal(child.status, 0);
  assert.equal(JSON.parse(child.stdout).errors.length, 0);
});

test('CLI accepts a file path containing spaces', () => {
  const dir = mkdtempSync(join(tmpdir(), 'human writing '));
  const file = join(dir, 'draft with spaces.md');
  writeFileSync(file, '先修测试，再发布。', 'utf8');
  try {
    const child = spawnSync(process.execPath, [scriptPath, '--json', file], { encoding: 'utf8' });
    assert.equal(child.status, 0);
    assert.equal(JSON.parse(child.stdout).errors.length, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('CLI returns two when the input file cannot be read', () => {
  const dir = mkdtempSync(join(tmpdir(), 'human-writing-missing-'));
  try {
    const child = spawnSync(process.execPath, [scriptPath, '--json', join(dir, 'missing.md')], {
      encoding: 'utf8',
    });
    assert.equal(child.status, 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('CLI returns zero when there are only warnings', () => {
  const child = spawnSync(process.execPath, [scriptPath, '--json'], {
    input: '玩家普遍认为战斗很爽。',
    encoding: 'utf8',
  });
  assert.equal(child.status, 0);
  assert.ok(JSON.parse(child.stdout).warnings.length > 0);
});
