#!/usr/bin/env bash
# CI 检查：skill 结构、frontmatter、体积预算、本机路径、相对链接、废弃术语、引用文件可发现。
set -uo pipefail

# 长度预算按字符计，不随调用环境 locale 变化（C locale 下中文会被按字节算）。
for _loc in C.UTF-8 en_US.UTF-8; do
  if LC_ALL="$_loc" locale charmap >/dev/null 2>&1; then
    export LC_ALL="$_loc"
    break
  fi
done

cd "$(dirname "$0")/.."
fail=0
err() { echo "FAIL: $*"; fail=1; }

# 0. 布局：skill 必须恰好位于 <group>/<skill-id>/SKILL.md
stray_skills=$(find . -name SKILL.md -not -path './.git/*' | awk -F/ 'NF != 4')
[ -z "$stray_skills" ] || err "SKILL.md 必须位于 <group>/<skill-id>/SKILL.md: $stray_skills"

# 1. 每个 skill：SKILL.md 存在、name 匹配叶子目录名、description ≤ 512 字符、SKILL.md ≤ 220 行
while IFS= read -r f; do
  d=${f%/SKILL.md}
  dir_name=${d##*/}
  name=$(sed -n 's/^name: //p' "$f" | head -1)
  [ "$name" = "$dir_name" ] || err "$d: name '$name' does not match directory '$dir_name'"
  desc=$(sed -n 's/^description: //p' "$f" | head -1)
  [ -n "$desc" ] || err "$d: missing description"
  len=${#desc}
  [ "$len" -le 512 ] || err "$d: description too long ($len > 512)"
  lines=$(awk 'END { print NR }' "$f")
  [ "$lines" -le 220 ] || err "$d: SKILL.md too long ($lines > 220 lines)"
done < <(find . -mindepth 3 -maxdepth 3 -name SKILL.md -not -path './.git/*' | sort)

readme_lines=$(awk 'END { print NR }' README.md)
[ "$readme_lines" -le 160 ] || err "README.md too long ($readme_lines > 160 lines)"

# 2. SKILL.md 不得出现本机绝对路径（示例行除外）；standards 属偏好层，允许项目配置路径
while IFS= read -r line; do
  [ -n "$line" ] && err "absolute path: $line"
done < <(grep -rn -E '~/|/Volumes/|/Users/' --include='SKILL.md' . 2>/dev/null | grep -v -E '示例|example|扫描种子|模式')

# 3. 相对 markdown 链接可解析（README/SKILLS 与所有 SKILL.md/standards.md）
check_links() {
  local file=$1 dir target
  dir=$(dirname "$file")
  while IFS= read -r target; do
    [ -z "$target" ] && continue
    case "$target" in
      http*|mailto:*|\#*) continue ;;
    esac
    target=${target%%#*}
    [ -z "$target" ] && continue
    [ -e "$dir/$target" ] || err "$file: broken link -> $target"
  done < <(grep -oE '\]\([^)#]+\)' "$file" | sed -E 's/^\]\(//; s/\)$//')
}

for f in README.md SKILLS.md; do
  [ -f "$f" ] && check_links "$f"
done
while IFS= read -r f; do
  check_links "$f"
done < <(find . \( -name SKILL.md -o -name standards.md \) -not -path './.git/*' | sort)

# 4. 废弃术语扫描（词表见 skill-audit/references/terminology.md）
# 允许术语表自身、明确标注的迁移说明/历史原文；其他命中一律失败。
while IFS= read -r line; do
  [ -n "$line" ] && err "deprecated term: $line"
done < <(
  grep -rn -E '契约|门禁|阻断' --include='*.md' --exclude-dir=.git . 2>/dev/null \
    | grep -v 'skill-audit/references/terminology.md' \
    | grep -v -E '旧词|原词|迁移|替代|不要写|反例'
)

# 5. SKILLS.md 索引与 frontmatter 同步（生成器见 scripts/gen-readme-index.sh）
bash scripts/gen-readme-index.sh --check >/dev/null 2>&1 \
  || err "SKILLS.md skill index stale: run bash scripts/gen-readme-index.sh"

# 6. 引用文件可发现：skill 下除 SKILL.md / standards.md 外的 .md 必须被其他 .md 按文件名提及；
#    一次性审计快照与未引用草稿留在活跃目录只会制造噪音。
while IFS= read -r f; do
  base=$(basename "$f")
  grep -rFq --include='*.md' --exclude-dir=.git --exclude="$base" -e "$base" . 2>/dev/null \
    || err "unreferenced doc: $f (basename '$base' not mentioned by any other .md)"
done < <(find . -mindepth 4 -name '*.md' -not -path './.git/*' | sort)

if [ "$fail" -ne 0 ]; then
  echo "skills check failed"
  exit 1
fi
echo "skills check passed"
