# Skills

个人 agent skills 仓库。每个 skill 位于 `<group>/<skill-id>/`，入口是 `SKILL.md`；完整定位见 [SKILLS.md](SKILLS.md)，触发与边界看各 skill 的 `description` 和「不适用」节。

## 从这里开始

| 我要… | 直接用 |
|---|---|
| 写代码 / 改项目 | `delivery-stage` → `execution-loop`（隔离写任务用 `worktree-workflow`） |
| 写测试 / 查 bug | `tdd` / `diagnosing-bugs` |
| 不熟悉领域，先判断问题问对没 | `expert-reframe` |
| 定设计 / 技术方案 / 边界 | `design-stage` |
| 写文档 | `docs-core` + `software-docs` / `game-docs` / `narrative-docs` |
| 做游戏玩法 | `game-docs` + 对应的 `game-*` 设计 skill |
| 审代码 / 文档 / 方案 / 验证 | `code-review` / `docs-audit` / `review` / `verification-harness` |
| 反复出错 / 定指标 / 处理密钥 | `recurrence-guard` / `verification-gates` / `secret-handling` |
| 写 TypeScript / Rust | `typescript-conventions` / `rust-conventions` |
| 以上都不像 | 看 [SKILLS.md](SKILLS.md) 的完整索引 |

阶段流转：设计 → 交付 → 反馈（可回流），入口是 `design-stage` / `delivery-stage` / `feedback-stage`。

## 结构

```text
skills/
├─ README.md / SKILLS.md
├─ tools/                 # 仓库工具：结构检查、索引生成、hooks
└─ <group>/<skill-id>/
   ├─ SKILL.md            # 唯一入口
   ├─ standards.md        # 可选：可替换偏好
   ├─ references/         # 可选：按需加载的方法、检查单、profile、workflow
   ├─ templates/          # 可选：可复制模板
   └─ scripts/            # 可选：可执行检查/生成器
```

分组目录：`stages/` 阶段流程、`execution/` 执行与提交、`quality/` 审查与验证、`docs/` 文档体系、`design/` 设计方法、`game/` 游戏、`research/` 调研与跟踪、`meta/` 元工具、`integration/` 集成与诊断。skill ID = 叶子目录名；跨 skill 只写 skill ID，相对 Markdown 链接只用于同一个 skill 内部。

## 约定

- 设计/方案/范围/取舍先问；执行/提交/推送直接做到目标，只在真实阻塞时停。
- force push、删分支/数据、部署、密钥操作等不可逆操作必须先问。
- 文档档位与槽位见 `docs-core`，仓库术语见 `meta/skill-audit/references/terminology.md`，提交见 `git-commit`。
- `game-*` 只保留原则与边界；本机模板、脚本、检查单与失败模式在工作区 `.notes/game/`。

## 加载

不要复制到全局 `~/.agents/skills/`；本仓库是唯一事实源。在需要使用的目录的 `opencode.json` 指向本仓库：

```json
{
  "$schema": "https://opencode.ai/config.json",
  "skills": ["/path/to/skills"]
}
```

skill 由 `description` 自动判断触发，也可用 `@skill-id` 指定；显式配置与项目目录优先于全局来源。

## 维护

- 新增/修改先过 `skill-audit`：规则放 `SKILL.md`，偏好放 `standards.md` / `references/`，模板放 `templates/`，可执行检查放 `scripts/`；规则须来自真实失败案例，优先替换或合并旧条目。
- skill 位于 `<group>/<skill-id>/`，叶子目录名 = `name` = skill ID，`description` 写清适用/不适用。
- 新增/改名 skill 或改 `description` 后运行 `bash tools/gen-readme-index.sh` 重建 [SKILLS.md](SKILLS.md)（新增分组在脚本 `GROUP_ORDER` 与 `group_label` 登记）；`SKILLS.md` 勿手改。
- 合并 `main` 前必须通过 `bash tools/check-skills.sh`（CI/pre-push 同）和 `skill-audit` 语义审计；本地安装 hook：`bash tools/install-git-hooks.sh`。
- 每季度裁剪：按实际触发/引用证据合并或删除未用规则与引用文件；一次性审计/评估报告不进活跃引用。
