#!/usr/bin/env bash
# 生成 SKILLS.md（Skill 索引）：定位文本取自各 SKILL.md description 的首句，
# 分类映射在本脚本内维护。--check 模式只校验同步，不写文件。
set -uo pipefail

cd "$(dirname "$0")/.."

BEGIN_MARK='<!-- BEGIN GENERATED: skill-index -->'
END_MARK='<!-- END GENERATED: skill-index -->'
INDEX=SKILLS.md

# 分类映射：每行「分类名 skill1 skill2 ...」。新增 skill 必须登记到这里。
#
# 分类原则：按「什么时候会想到它」切，不按内容性质切。
#
# 判据（三条都要满足）：
#   1. 分类名能预测内容——看到名字能说出里面大概有什么
#   2. 单类不超过总数的 1/4——超过通常说明它退化成兜底
#   3. 类内成员有共同点——任意挑两个，能说出为什么同类
#
# 历史：「基础与方法」曾装 13 个（文档规则 + 游戏数值 + 验证方法），
# 违反 1 和 3，已拆开。「元工具」规模较小（human-writing / skill-audit /
# verification-gates / recurrence-guard），是已知例外：再拆会变成单人类，比小类更糟。
mapping() {
  cat <<'EOF'
阶段流程 design-stage delivery-stage feedback-stage
执行与提交 execution-loop worktree-workflow git-commit secret-handling rust-conventions typescript-conventions tdd
审查与验证 code-review docs-audit review diagnosing-bugs verification-harness
文档体系 docs-core software-docs game-docs narrative-docs
设计方法 backend-design responsibility-design experience-architecture ui-baseline roadmap-planning
游戏设计 game-combat-model game-systems-balance level-encounter-design game-ai-design game-stealth game-choice-consequence game-roguelite game-feel game-validation-design
游戏实现 godot-game-runtime game-animation-rig game-audio
调研与跟踪 topic-research code-digest implementation-track session-handoff
元工具 human-writing skill-audit verification-gates recurrence-guard
集成与诊断 llm-integration cross-project-integration network-fetch-diagnosis
EOF
}

fail() { echo "FAIL: $*" >&2; exit 1; }

# 完整性：每个 skill 目录恰好登记一次，登记项必须存在
listed=$(mapping | awk '{for(i=2;i<=NF;i++) print $i}' | sort)
actual=$(for d in */; do d=${d%/}; [ "$d" = scripts ] && continue; echo "$d"; done | sort)
dup=$(echo "$listed" | uniq -d)
[ -z "$dup" ] || fail "映射重复登记: $dup"
missing=$(comm -13 <(echo "$listed") <(echo "$actual"))
[ -z "$missing" ] || fail "skill 未登记到分类映射: $missing"
ghost=$(comm -23 <(echo "$listed") <(echo "$actual"))
[ -z "$ghost" ] || fail "映射登记了不存在的 skill: $ghost"

# 生成索引节
section=$(mktemp)
trap 'rm -f "$section"' EXIT
while read -r cat skills; do
  printf '### %s\n\n| Skill | 定位 |\n|---|---|\n' "$cat"
  for d in $skills; do
    desc=$(sed -n 's/^description: //p' "$d/SKILL.md" | head -1)
    [ -n "$desc" ] || fail "$d: missing description"
    summary=${desc%%。*}
    summary=${summary//|/\\|}
    printf '| `%s` | %s |\n' "$d" "$summary"
  done
  printf '\n'
done < <(mapping) > "$section"

expected=$(mktemp)
trap 'rm -f "$section" "$expected"' EXIT
{
  cat <<'HEADER'
# Skill 索引

> 本文件由 `scripts/gen-readme-index.sh` 从各 SKILL.md 的 `description` 首句生成，勿手改。分类映射在脚本内维护；新增 skill 需登记后运行 `bash scripts/gen-readme-index.sh` 重新生成，CI 会校验同步。README 只做任务导航。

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
