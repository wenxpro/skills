#!/usr/bin/env bash
# 生成 SKILLS.md（Skill 索引）：分类由顶层分组目录决定；
# 分组顺序与显示名在本脚本内维护；定位文本取自各 SKILL.md description 的首句。
# --check 模式只校验同步，不写文件。
set -uo pipefail

cd "$(dirname "$0")/.."

BEGIN_MARK='<!-- BEGIN GENERATED: skill-index -->'
END_MARK='<!-- END GENERATED: skill-index -->'
INDEX=SKILLS.md

# 分组目录顺序与显示名。skill 放在 <group>/<skill-id>/SKILL.md；新增分组时在这里登记。
GROUP_ORDER="stages execution quality docs design game research meta integration"

group_label() {
  case "$1" in
    stages) echo "阶段流程" ;;
    execution) echo "执行与提交" ;;
    quality) echo "审查与验证" ;;
    docs) echo "文档体系" ;;
    design) echo "设计方法" ;;
    game) echo "游戏" ;;
    research) echo "调研与跟踪" ;;
    meta) echo "元工具" ;;
    integration) echo "集成与诊断" ;;
    *) echo "$1" ;;
  esac
}

fail() { echo "FAIL: $*" >&2; exit 1; }

# 完整性：每个 skill 恰好位于一个已知分组，登记与目录一致
for g in $GROUP_ORDER; do
  [ -d "$g" ] || fail "分组目录不存在: $g"
done

actual=$(find . -mindepth 3 -maxdepth 3 -name SKILL.md -not -path './.git/*' \
  | awk -F/ '{print $(NF-2), $(NF-1)}' | sort)

listed=$(for g in $GROUP_ORDER; do
  find "$g" -mindepth 2 -maxdepth 2 -name SKILL.md -not -path './.git/*' 2>/dev/null \
    | awk -F/ -v g="$g" '{print g, $(NF-1)}'
done | sort)

[ "$actual" = "$listed" ] || fail "分组目录与 GROUP_ORDER 不一致；检查是否有未登记分组或放错层的 skill"

dup=$(printf '%s\n' "$listed" | awk '{print $2}' | sort | uniq -d)
[ -z "$dup" ] || fail "skill ID 重复: $dup"

# 生成索引节
section=$(mktemp)
trap 'rm -f "$section"' EXIT
for g in $GROUP_ORDER; do
  printf '### %s\n\n| Skill | 定位 |\n|---|---|\n' "$(group_label "$g")"
  while IFS= read -r f; do
    d=$(dirname "$f")
    id=$(basename "$d")
    desc=$(sed -n 's/^description: //p' "$f" | head -1)
    [ -n "$desc" ] || fail "$d: missing description"
    summary=${desc%%。*}
    summary=${summary//|/\\|}
    printf '| `%s` | %s |\n' "$id" "$summary"
  done < <(find "$g" -mindepth 2 -maxdepth 2 -name SKILL.md -not -path './.git/*' | sort)
  printf '\n'
done > "$section"

expected=$(mktemp)
trap 'rm -f "$section" "$expected"' EXIT
{
  cat <<'HEADER'
# Skill 索引

> 本文件由 `scripts/gen-readme-index.sh` 从各 SKILL.md 的 `description` 首句生成，勿手改。分类由顶层分组目录决定（分组顺序与显示名在脚本内维护）；新增 skill 放进对应分组后运行 `bash scripts/gen-readme-index.sh` 重新生成，CI 会校验同步。README 只做任务导航。

HEADER
  printf '%s\n' "$BEGIN_MARK"
  cat "$section"
  printf '%s\n' "$END_MARK"
} > "$expected"

if [ "${1:-}" = --check ]; then
  [ -f "$INDEX" ] || fail "$INDEX 不存在，运行 bash scripts/gen-readme-index.sh 重新生成"
  if ! diff -q "$INDEX" "$expected" >/dev/null; then
    fail "$INDEX 与 frontmatter 不同步，运行 bash scripts/gen-readme-index.sh 重新生成"
  fi
  echo "skill index in sync"
else
  mv "$expected" "$INDEX"
  echo "skill index regenerated"
fi
