---
name: game-docs
description: 游戏项目文档：默认 Brief 轻量（一页 Run Brief + 当前里程碑的规则/最小验收，可配合少量主题文档）；仅命中承诺/协作/不可逆/举证边界时展开完整体系（GDD、验收矩阵、ADR、试玩）。适用于新游戏立项、写/重构 GDD、定义验收、记录试玩；不适用于纯代码、多屏幕体验架构（experience-architecture）、纯叙事/剧本文档（narrative-docs）、文档集审核（docs-audit）、规划（roadmap-planning）、跟踪（implementation-track）、纯表达润色（human-writing）。Game docs / GDD / spec / acceptance / playtest.
---

# Game Docs

建立和维护游戏项目文档。槽位模型、单一事实源、变更流程见 `docs-core`；本 skill 只定义游戏特化部分。

## 何时使用

- 新游戏项目：Run Brief / GDD / spec
- 把现有设计文档重构为可验收形式
- 定义验收标准 / QA 矩阵
- 记录和分析试玩
- 变更行为但不让 spec 漂移

不适用：纯代码修复、一次性设计问答、只想要代码、当前里程碑之后的内容、纯故事/剧本/世界观文档（用 `narrative-docs`）、不改变结构/归属/结论的纯表达润色（用 `human-writing`）。

独立宣传文案从零写作且不建立文档体系时用 `human-writing`。混合任务由本 skill 定 GDD 结构、归属和验收，`human-writing` 只负责表达。

## 核心规则

1. **默认 Brief，先短后长**：循环没被验证前，Run Brief 保持一页；需要实现和验收时，才补当前里程碑的可判定规则与最小验证。命中 [docs-core 文档模式](../docs-core/references/doc-mode.md) 的升级边界后，才进入 System 文档体系；System 槽位与编号按 `docs-core/standards.md` 的 Game 表。
2. **只写当前里程碑**：当前循环未验证前，不提前写更长的单局模式、Boss、多角色。
3. **每条 P0 规则都有验证方式**：System 模式映射到验收用例；Brief 可用测试、试玩观察或可执行检查；无法验证就不是规则。
4. **按风险评审**：需要正式评审时用 `review` skill 的 `references/profiles/game.md`；单人原型可用测试与试玩结论代替正式评审档案，System 模式再留评审记录。
5. **多屏幕/入口先画体验架构**：涉及首页、配置、暂停、结算、设置等产品表面时先用 `experience-architecture` 写 Experience Map。
6. **验证设计先于验收**：模型假设、失败判据、证据层级用 `game-validation-design`；战斗模型用 `game-combat-model`；平衡用 `game-systems-balance`；关卡/遭遇用 `level-encounter-design`；AI 用 `game-ai-design`；验收矩阵只写可执行判定。
7. **写进目标项目的文档位置**：System 默认 `docs/`，Brief 可用项目根的主题文档；模板只给结构，内容必须项目自己填，不把项目内容写进 skill。

## 跨项目设计模式

写 Spec 或评审前对照 `references/design-patterns.md`：单局结构、决策密度与承诺、威胁-成长匹配、空间-胜负耦合、变换规则、证据阶梯、可归因失败、表现-规则分离、平衡基准值、错误预防与恢复、资源经济、随机性约束、构筑因子阶段。模式是检查表，不是项目规则。

## 本机实践

GDD 模板、文档工作流、语言/里程碑偏好、脚手架与检查脚本在工作区 `.notes/game/game-docs/`。

## 边界

- 不猜项目名 / 类型 / 核心动词 / 里程碑
- 不把项目内容写进 skill（skill 只读）
- 设计阶段：`design-stage`；评审 `review`；规划 `roadmap-planning`
- 故事/剧本/世界观文档用 `narrative-docs`；本 skill 只负责玩法、关卡、数值与游戏验收
