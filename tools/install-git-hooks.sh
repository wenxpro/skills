#!/usr/bin/env bash
# 安装 skills 仓库本地 Git hooks。
# 使用：bash tools/install-git-hooks.sh
set -euo pipefail

repo_root=$(git rev-parse --show-toplevel)
cd "$repo_root"

git config core.hooksPath tools/hooks
chmod +x tools/hooks/pre-push tools/check-skills.sh

echo "installed: core.hooksPath=tools/hooks"
echo "pre-push will run tools/check-skills.sh"
