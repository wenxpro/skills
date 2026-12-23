---
name: skill-audit
description: Skills 仓库审核：抽象分层、结构、触发边界、主动行为/干预策略、术语一致性、交叉引用、职责重叠、合并/拆分评估，以及行为评估/证伪；skills 项目合并到 main 前默认自检。适用于新增/修改 skill 后、仓库发布前、合并 skills main 前、验证 skill 是否合理有效；不适用于项目文档集审核（docs-audit）与 skill 内容评审（review）。
---

# Skill 仓库审核

目标：每个 skill 的通用层只放「换一个项目仍成立」的内容；项目/领域细节下沉到 profile 或标注示例；结构可安装、触发不混淆。

## 何时使用

- 新增或修改 skill 后
- 仓库发布前
- 准备把 skills 仓库改动合并到 `main` 前（默认自检门）
- 怀疑通用层混入项目细节（具体数值、文件格式、项目名、编号）
- 怀疑 skill 触发不对、加载后无效，或需要对抗测试/证伪

不适用：项目文档集审核（用 `docs-audit`）、skill 内容的多角色评审（用 `review` + docs profile）。

## 合并前检查（默认自检）

对 skills 仓库的改动，**合并到 `main` 前默认执行一次本 skill**，不需要用户额外提醒。

分工：

1. **CI / pre-push 硬检查**：`.github/workflows/skills-check.yml` 和本地 `scripts/hooks/pre-push` 负责跑 `scripts/check-skills.sh`；机械检查不可绕过。
2. **语义审计**：本 skill 负责抽象分层、触发边界、主动行为、职责重叠；不重复维护机械检查规则。
3. **默认流程**：确认 CI / pre-push 已通过（本地无 hook 时手动跑一次脚本）→ 做语义审计 → 输出「必须改 / 建议改 / 核对无误」→ 未通过不合并。
4. **行为评估**：涉及 description、触发边界、职责重叠或核心规则时，按 `references/evaluation.md` 跑最小评估；只有结构证据时，只能声明“未评估有效性”。
5. 用户明确要求跳过：记录“未审计”，不得声称通过。
6. 频率：同一批合并只跑一次；编辑过程中不打断。

这是本 skill 唯一默认主动行为；其他时候保持被动。

## Skill 设计模型（审计判据来源）

- **职责**：一个 skill 一类任务；`description` 写清做了什么、何时用、何时不用
- **触发边界**：负面清单与正面清单同等重要
- **行为策略**：主动提示/打断的条件、频率、拒绝后行为、信息不足时的降级
- **执行边界**：边界 / Guardrails、反模式、止损条件
- **交接边界**：与相邻 skill 的分工与输入输出，依赖方向明确
- **分层**：通用流程 / 可替换偏好 / 示例 / 模板（见第二步判据）
- **反模式**：description 过宽、无边界节、skill 间循环依赖、把偏好写进通用层

## 操作顺序

0. 合并 `main` 前：确认 CI / pre-push 硬检查 + 做语义审计
1. 结构扫描
2. 抽象分层扫描
3. 术语一致性
4. 交叉引用与职责边界
5. 主动行为与干预策略
6. 高风险/触发重叠：行为评估（有效性）
7. 输出报告

## 仓库架构约定

- 三层协议：设计 → 评审 → 验收；规划、交付、反馈是外围阶段，不塞进三层。
- 垂直领域用三件套挂接：`design`（方法/默认值/失败模式）、`review`（角色/否决/证据）、`acceptance`（AC 类别/证据/样例）。
- 当前切片：`game-docs`（游戏）、`narrative-docs`（长剧本/叙事）、`software-docs`（软件文档）、`backend-design`（后端）、`ui-baseline`（前端/UI）。
- 验收类别与证据阶梯统一在 `docs-core/references/acceptance-taxonomy.md`；垂直 skill 只引用，不重复维护。
- 新增垂直领域时先判断能否复用现有切片；只有在触发边界独立时才新建 skill。

## 第一步：结构扫描

逐个 skill 检查：

- 叶子目录名 = frontmatter `name`（小写字母数字、单连字符）；skill 位于 `<group>/<skill-id>/`
- `description` 写清触发场景与「不适用」，长度 ≤512（与 `scripts/check-skills.sh` 一致）
- 引用的文件都存在（`standards.md`、`references/...`、`templates/...`、`scripts/...`）
- `standards.md` 可整体替换：通用流程不依赖其具体条款
- 无本机绝对路径；示例用 `<target>`、`<project>`

写法层面（上下文指针、常驻负荷、信息层级、完成判据、裁剪）按 [references/agent-doc-writing.md](references/agent-doc-writing.md) 自检；它只管写法，抽象分层仍按第二步。

改过 `description` 后，按 `references/trigger-cases.md` 跑触发回归。

## 第二步：抽象分层扫描（核心）

按内容性质判定落层：

| 层 | 可以写 | 不要写 |
|---|---|---|
| 通用规则 / 流程（`SKILL.md`） | 领域无关的规则、检查项、决策问题 | 项目名、版本号、具体功能名、数值阈值、文件格式、专属工具名 |
| 领域 profile（`standards.md` 的 profile 节） | 游戏/软件等领域概念与角色 | 本项目专有名词、本项目数值 |
| 示例（明确标注「示例」） | 具体实现片段、领域例子 | 把示例当成规范规则 |
| 模板（`templates/`） | 领域词（模板是脚手架，不是规则） | 项目实际内容 |
| 仓库外（工作区笔记） | 本机环境事实：地址、端口、路径、实测数值、可用节点 | 通用规则、可跨机器复用的结论 |

判据：**换一个项目，这句话还成立吗？** 不成立就下沉到 profile 或标注示例。

再判一层：**换一台机器，这句话还成立吗？** 不成立说明它只对本机成立，不该进本仓库——移到工作区的笔记目录（如 `.notes/<topic>/`），仓库里只留占位符与判断方法。

扫描种子（grep）：

- 具体数值与阈值：`\d+\s*(FPS|ms|秒|分钟|人|%)`
- 本机路径与环境（扫描模式）：`~/`、`/Volumes/`、用户目录
- 文件格式与引擎概念：`.tres`、`.tscn`、Godot / Unity / Unreal
- 项目专有名词：具体包名、孤立编号（如 `09`）、功能名（HUD、升级表、奖励发放）
- 专属工具名：`check-docs`、`check-review`（保留时加「如」或移到 standards）
- 示例编号：决策号（如 `A1/A5`）、里程碑号（如 `M1`）——应标注为示例或移到 profile

判定后给下沉建议：移到 `standards.md` 的 profile 节，或加「示例」标注。**优先下沉而不是删除**——项目细节是资产，放对层即可。

## 第三步：术语一致性

1. **以术语表为准**：本仓库的规范说法与废弃词见 `references/terminology.md`；skill 引用的项目专有术语，以项目术语表为准。
2. **全库扫描**：`SKILL.md`、`standards.md`、`README.md`、`templates/` 都要扫，不只改入口文件。
3. **允许引用旧词**：术语表的「不要写」列、明确标注的迁移说明、历史原文可以保留；其他命中一律替换。
4. **同一概念只用一种说法**：不要在同一段混用规范词和旧词。
5. **跑检查**：替换后跑 `scripts/check-skills.sh`；它包含废弃词扫描，零命中才算完成。

## 第四步：交叉引用与职责边界

- 各 skill 的「不适用」「交接」指向的 skill 都存在
- 同一检查项不在多个 skill 重复维护（重复时确认是引用关系）
- 职责边界：两个 skill 的对象/触发是否冲突（如文档审核 vs 仓库审核；代码过时 vs 文档漂移）
- 阶段 playbook skill（如 `design-stage`）只写本阶段入口、检查、出口与交接；不复制生命周期表或具体方法，避免和底层 skill 双重维护
- 关系图与交接文字一致（如 roadmap 的下一步是否在两边都写了 execution-loop）

> 多个 skill 总是同时触发时，按 [references/consolidation.md](references/consolidation.md) 判断关系类型与改造方式：同一职责可合并，阶段链路用 runbook，领域差异用 profile，名称混淆用改名；不要只按“前后出现”合并。

## 第五步：主动行为与干预策略

对会主动提示、打断、建议切换/停止/提交的 skill，逐项检查：

- 触发条件是否可观察（事件、状态、用户输入）
- 不触发的条件是否写清
- 频率上限：每个任务最多提示几次
- 用户拒绝后是否停止；何时可以再提
- 信息不足时是继续、追问还是停止
- 状态过期/新会话误读时是否先验证
- 是否有「不行动」的默认路径

纯参考型 skill 也要声明「无主动行为」，避免被误用为打断用户的策略。

多轮行为用例见 `references/trigger-cases.md` 的「多轮行为与干预策略」；详细判据见 `references/behavior-policy.md`。

## 第六步：行为评估（有效性）

结构审计回答「写得对不对」，行为评估回答「加载后是否更好」。涉及 `description`、触发边界、职责重叠或核心规则时，合并前按 `references/evaluation.md` 至少跑 L1 + L2；要声明「有效」时到 L3/L4。

最小要求：

- 用例覆盖 positive / negative / ambiguous / conflict，留 holdout；
- with / without / competing 三组变体，盲评；
- 记录 skill 调用、任务成功、质量、token / 延迟；
- 有失败判据；失败用例回写 `references/trigger-cases.md` 或 `description`；
- 报告用 `templates/eval-report.md`。

只有结构检查、没有行为证据时，只能写「未评估有效性」，不能写「通过」或「有效」。

## 第七步：输出报告

沿用 `docs-audit` 的三组格式：

- **必须改**：违反抽象分层、引用断裂、frontmatter/目录不匹配、废弃术语未替换、主动行为缺少频率/拒绝后/降级规则
- **建议改**：示例标注缺失、领域词未下沉、职责边界模糊、缺少多轮行为用例
- **核对无误**：列出核对的 skill 与检查项；附 CI / pre-push 结果

## 反例库（本仓库已实际发现）

- 通用 `SKILL.md` 写「HP/冷却」「`.tres` 存状态」「HUD 判断升级 ID」——游戏与 Godot 专有内容进了通用层
- 示例写「文档：09 / 03」——`09` 不在本仓库 00~07 编号体系内，示例自身不自洽
- 验证门写「涉及密度/渲染/生成」——领域词未标注示例
- 检查项写「模式/难度相关数值」——领域概念混入通用审核清单
- 统一术语后只改 `SKILL.md`，README/模板仍留旧词——按 `references/terminology.md` 全库扫描，并跑 `scripts/check-skills.sh`
- 只写「何时使用」，不写「何时主动提示、最多几次、用户拒绝后怎么办」——按 `references/behavior-policy.md` 补策略
- 参考型 skill 频繁打断用户，或主动型 skill 在信息不足时直接建议切换——先声明主动/被动，再写触发与降级
- 未跑 `skill-audit` / `scripts/check-skills.sh` 就直接合并 skills `main`——视为漏门
- 只跑结构检查就宣称 skill 有效——按 `references/evaluation.md` 补触发回归/消融；没有行为证据只能写“未评估”
- 只用正例、没有 holdout/对照，或用写 skill 的同一模型自评——按评估层级补 negative/conflict 与盲评

这些模式应作为 grep 种子，每次扫描；行为策略类问题按 `references/behavior-policy.md` 逐项核对。

## 边界

- 只审 skill 仓库；项目文档集审核用 `docs-audit`
- 报告先于修改：先输出三组清单，确认后再动文件
- 不改变 skill 设计意图；修复优先下沉，不删除项目细节
- 判据以本 skill 为准，README 只引用
- 合并 `main` 前默认自检；用户明确跳过时标注未审计，不作为通过
- 结构审计 ≠ 行为有效；没有行为证据时只声明“未评估”
- 行为评估的成本/样本有限；结论要写证据层级和限制

## 与 README 的关系

三层判据以本 skill 为准；README「新增/维护 skill」只保留一句「抽象边界见 `skill-audit`」，避免两处维护。
