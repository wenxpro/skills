# Skills

个人 agent skills 仓库。每个 skill 位于 `<group>/<skill-id>/`，入口是 `SKILL.md`，可附带 `standards.md`、`references/`、`templates/`、`scripts/`。README 只做导航；全部 skill 的定位见 [SKILLS.md](SKILLS.md)（由脚本生成）。每个 skill 的触发与边界见其 `description` 和「不适用」节。

> 所有 skill 由 `description` 的适用/不适用边界自动判断触发；需要时可用 `@skill-id` 显式指定，但不是必需前置。

## 从这里开始

| 我要… | 直接用 |
|---|---|
| 写代码 / 改项目 | `delivery-stage` → `execution-loop`（隔离写任务用 `worktree-workflow`） |
| 写测试 / 查不清根因的 bug | `tdd` / `diagnosing-bugs` |
| 给项目造/维护真实应用验证能力 | `verification-harness` |
| 写 TypeScript / TSX | `typescript-conventions` |
| 处理密钥 / 凭据 | `secret-handling` |
| 定设计 / 技术方案 / 边界 | `design-stage` |
| 做游戏玩法 | `game-docs` + 对应的 `game-*` 设计 skill |
| 写文档 | `docs-core` + `software-docs` / `game-docs` / `narrative-docs` |
| 审代码 / 文档 / 方案 | `code-review` / `docs-audit` / `review` |
| 反复出错 / 跨设备复发 | `recurrence-guard` |
| 定指标 / 判断检查是否形同虚设 | `verification-gates` |
| 以上都不像 | 看 [SKILLS.md](SKILLS.md) 的完整索引 |

阶段流转：设计 → 交付 → 反馈（可回流），入口分别是 `design-stage` / `delivery-stage` / `feedback-stage`。

## 仓库结构

```text
skills/
├─ README.md / SKILLS.md
├─ scripts/                 # 仓库工具：结构检查、索引生成、hooks
└─ <group>/<skill-id>/
   ├─ SKILL.md              # 唯一入口
   ├─ standards.md          # 可选：可替换的个人/团队偏好
   ├─ references/           # 可选：按需加载的方法、检查单、profile、workflow
   ├─ templates/            # 可选：可复制模板
   └─ scripts/              # 可选：可执行检查/生成器
```

分组目录：`stages/` 阶段流程、`execution/` 执行与提交、`quality/` 审查与验证、`docs/` 文档体系、`design/` 设计方法、`game/` 游戏、`research/` 调研与跟踪、`meta/` 元工具、`integration/` 集成与诊断。OpenCode 按 `SKILL.md` 所在叶子目录取 skill ID；叶子目录名保持不变，ID 不变。跨 skill 只写 skill ID，相对 Markdown 链接只用于同一个 skill 内部。

## 常用引用文件

这些文件不在 [SKILLS.md](SKILLS.md) 的 skill 索引里（索引只列 `SKILL.md`），但常用：

| 文件 | 内容 |
|---|---|
| `docs/docs-core/references/doc-mode.md` | 文档模式 Brief/System 判据与升降档 |
| `docs/docs-core/references/acceptance-taxonomy.md` | 验收类别与证据阶梯 |
| `stages/design-stage/references/decision-locks.md` | 不可逆决定与 kill criteria |
| `stages/design-stage/references/grilling.md` | 方向未定时的设计拷问协议（设计树/逐轮/推荐答案） |
| `stages/design-stage/references/prototype.md` | 用丢弃原型回答设计问题 |
| `docs/game-docs/references/design-patterns.md` | 游戏跨项目设计模式（抽象参考） |
| `quality/code-review/references/blast-radius.md` | 合并前查改动外溢与证明安全事实 |
| `meta/verification-gates/references/measurement-report.md` | 性能/测量数字报告前体检 |
| `meta/skill-audit/references/agent-doc-writing.md` | 给 agent 写文档：指针、负荷、层级与裁剪 |
| `execution/git-commit/references/identity-fallback.md` | 提交身份缺失处理 |
| `execution/git-commit/references/windows-hygiene.md` | Windows 编码与行尾 |
| `integration/llm-integration/references/playtest-protocol.md` | LLM 试玩协议与回放 |

## 通用约定

- **交互边界**：设计/方案/范围/取舍先问；执行/提交/推送直接做到目标，只在真实阻塞时停。
- **不可逆操作**：force push、删分支/数据、部署、密钥操作必须先问。
- 文档档位（默认 Brief）、槽位、单一事实源、状态语义、验收编号与优先级见 `docs-core`；仓库术语见 `meta/skill-audit/references/terminology.md`；提交与推送见 `git-commit`。
- 纠错落点：反复出现的错误按 `recurrence-guard` 分流——换机器仍成立的项目要求进项目 README/脚本/CI，本机设备/网络事实进工作区 `.notes/<topic>/`，只有跨机器通用的规则才进 `skills/`。
- `game-*` 只保留抽象原则与边界；本机实操检查单、模板、脚本与失败模式见工作区 `.notes/game/`。

## 加载方式（本地优先）

不要把技能复制到全局 `~/.agents/skills/`。本仓库是唯一事实源，优先由工作目录本地加载，避免全局旧副本覆盖或分叉。

在需要使用技能的工作目录的 `opencode.json` 中指向本仓库（相对路径按当前工作目录解析，也可写绝对路径）：

```json
{
  "$schema": "https://opencode.ai/config.json",
  "skills": ["/path/to/skills"]
}
```

- 单项目也可使用 `<project>/.opencode/skills/`（或兼容的 `.agents/skills/`）；显式 `skills` 配置与项目目录优先于全局来源。
- 同 ID 技能本地优先；如果其他机器或历史配置里还留有 `~/.agents/skills/` 旧副本，应删除，直接更新本仓库即可。
- 所有技能都通过 `description` 自动判断是否加载；需要时可用 `@skill-id` 显式指定。
- `game-docs` / `narrative-docs` / `software-docs` 依赖 `docs-core`。`narrative-docs` 的评审角色在 `quality/review/references/profiles/narrative.md`。`backend-design` 与 `ui-baseline` 的输出落到 `software-docs` 定义的槽位，但可独立使用。
- `game-*` 只保留原则与边界；本机模板、脚本、检查单与失败模式在工作区 `.notes/game/`。

## 维护与合并检查

- 新增/修改 skill 先过 `skill-audit`：通用规则放 `SKILL.md`，偏好放引用文件，项目细节标示例；新增规则须来自真实失败案例，优先脚本化、合并或替换旧条目，不默认追加。
- 叶子目录名 = skill ID；`SKILL.md` 的 `name` 与叶子目录名一致；`description` 写清适用/不适用。预算由 `scripts/check-skills.sh` 检查：`SKILL.md` ≤ 220 行、`description` ≤ 512 字符、`README.md` ≤ 160 行、引用文件须被其他文档按文件名提及。
- skill 根目录只放 `SKILL.md` 与可选的 `standards.md`，其余文件放 `references/`、`templates/` 或 `scripts/`；引用文件用相对路径，不写本机绝对路径；跨 skill 只写 skill ID，不写跨 skill 相对链接；仓库术语见 `meta/skill-audit/references/terminology.md`，废弃词零命中。
- 高风险/触发重叠改动按 `meta/skill-audit/references/evaluation.md` 做最小行为评估（触发回归 + 消融），报告用 `meta/skill-audit/templates/eval-report.md`。
- 新增/改名 skill 或改 `description` 后：把 skill 放进对应分组目录，运行 `bash scripts/gen-readme-index.sh` 重建 [SKILLS.md](SKILLS.md)；新增分组时在 `scripts/gen-readme-index.sh` 的 `GROUP_ORDER` 与 `group_label` 登记；`SKILLS.md` 勿手改。
- 每季度做一次裁剪：按实际触发/引用证据合并或删除未用规则与引用文件；一次性审计/评估报告不进活跃引用。审计产出以「脚本化 / 合并 / 删除 / 明确豁免」收尾。

合并 `main` 前必须同时通过：

- **机械检查**：CI（`.github/workflows/skills-check.yml`）或本地 pre-push 跑 `bash scripts/check-skills.sh`
- **语义审计**：`skill-audit`（抽象分层、触发边界、主动行为、职责重叠）

本地安装 pre-push：

```sh
bash scripts/install-git-hooks.sh
```
