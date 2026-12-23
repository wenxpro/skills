# 提交身份回退

当前仓库缺 `user.name` / `user.email` 时按本流程解析。目标：不打断提交、不询问用户、不污染全局配置。

## 判定

- `git var GIT_COMMITTER_IDENT` 报错，或 `git config user.name` / `git config user.email` 输出为空 → 身份缺失。
- 已有身份（任何作用域）则照用，不覆盖、不"纠正"。

## 发现

扫描同父目录下的兄弟仓库，统计**本地**身份，取最高频的 name+email 组合：

```bash
root="$(git rev-parse --show-toplevel)/.."
for d in "$root"/*/; do
  [ -e "$d/.git" ] || continue
  n=$(git -C "$d" config --local user.name 2>/dev/null)
  e=$(git -C "$d" config --local user.email 2>/dev/null)
  [ -n "$n" ] && [ -n "$e" ] && printf '%s\t%s\n' "$n" "$e"
done | sort | uniq -c | sort -rn
```

取舍规则：

- 取最高频组合；排除明显的机器/代理身份（如 `*@localhost`、`opencode` 之类 bot 名）。
- 同一邮箱配多个名字时，取最高频组合里的名字，不自行拼接。
- 当前仓库 remote 账号（github/gitee 用户名）与某个候选名字一致时，优先该候选。
- 兄弟仓库都没有身份 → 走兜底，不猜。

## 应用

- 只写当前仓库本地：`git config --local user.name "<name>"`、`git config --local user.email "<email>"`。
- 或仅本次命令生效：`git -c user.name="<name>" -c user.email="<email>" commit ...`。
- 永不 `--global`；永不改其他仓库的配置。

## 兜底

- 同机找不到任何可用身份时，才问用户一次（名字 + 邮箱），拿到后仍只写本地。