---
name: game-docs
description: 游戏项目文档：默认 Brief 轻量（一页 Run Brief + 当前里程碑的规则/最小验收，可配合少量主题文档）；仅命中承诺/协作/不可逆/举证边界时展开完整体系（GDD、验收矩阵、ADR、试玩）。适用于新游戏立项、写/重构 GDD、定义验收、记录试玩；不适用于纯代码、多屏幕体验架构（experience-architecture）、纯叙事/剧本文档（narrative-docs）、文档集审核（docs-audit）、规划（roadmap-planning）、跟踪（implementation-track）、纯表达润色（human-writing）。Game docs / GDD / spec / acceptance / playtest.
---

# Game Docs

建立和维护游戏项目文档。槽位模型、单一事实源、变更流程见 `docs-core`；本 skill 只定义游戏特化部分与模板。

## 何时使用

- 新游戏项目：Run Brief / GDD / spec
- 把现有设计文档重构为可验收形式
- 定义验收标准 / QA 矩阵
- 记录和分析试玩
- 变更行为但不让 spec 漂移

不适用：纯代码修复、一次性设计问答、只想要代码、当前里程碑之后的内容、纯故事/剧本/世界观文档（用 `narrative-docs`）、不改变结构/归属/结论的纯表达润色（用 `human-writing`）。

独立宣传文案从零写作且不建立文档体系时用 `human-writing`。混合任务由本 skill 定 GDD 结构、归属和验收，`human-writing` 只负责表达。

## 核心规则

1. **默认 Brief，先短后长**：循环没被验证前，Run Brief 保持一页；需要实现和验收时，才补当前里程碑的可判定规则与最小验证。只有命中 [docs-core 文档模式](../docs-core/references/doc-mode.md) 的升级边界，才进入完整文档体系，不提前铺开模板、验收矩阵或试玩档案。
2. **只写当前里程碑**：当前循环未验证前，不提前写更长的单局模式、Boss、多角色。
3. **每条 P0 规则都有验证方式**：System 模式映射到验收用例；Brief 可用测试、试玩观察或可执行检查；无法验证就不是规则。
4. **按风险评审**：需要正式评审时用 `review` skill 的 `profiles/game.md`；单人原型可用测试与试玩结论代替正式评审档案，System 模式再留评审记录。设计模式对照 `references/design-patterns.md`。
5. **不复制其他项目的内容**：模板只给结构，内容必须项目自己填。
6. **写进目标项目的文档位置**（System 默认 `docs/`；Brief 可用项目根的主题文档），不写进 skill 目录。
7. **多屏幕/入口先画体验架构。** 涉及首页、配置、暂停、结算、设置、试炼等产品表面时，先用 `experience-architecture` 写一页 Experience Map；游戏内容仍由本 skill 负责。
8. **验证设计先于验收。** 模型假设、失败判据、反事实与证据层级用 `game-validation-design`；游戏机制测试分层、testbed/fixture、场景矩阵用 `game-validation-design`（`game-validation-design/references/gameplay-testing.md`）；游戏战斗模型用 `game-combat-model`；平衡用 `game-systems-balance`；关卡/遭遇用 `level-encounter-design`；AI 用 `game-ai-design`；验收矩阵只写可执行判定。

## 文档结构

默认 Brief 不强制下面的编号：用 1~3 份主题文档（如 README / Run Brief / 当前 Design Spec）即可，职责不混、证据留在测试与提交里。进入 System 模式后，再按 `docs-core/standards.md` 的 Game 表（00~05、07；06 可选）与 `references/templates/` 展开（决策记录模板 `04-adr/0000-adr-template.md`）；填法见各模板开头，完整流程见 `workflow.md`，完成检查见 `references/templates/07-checklists/checklists.md`。

跨项目的游戏设计模式见 `references/design-patterns.md`：单局结构、决策密度、威胁-成长、空间-胜负、变换规则、证据阶梯、可归因失败、表现-规则分离、平衡基准值、错误预防与恢复、资源经济（来源/消耗/回收）、随机性约束、构筑因子阶段。写 Spec 或评审时先对一遍，不要把模式当项目规则。

## 脚本（可选）

`scripts/` 提供脚手架与检查（Windows PowerShell）；仅 System 模式或已在维护编号 `docs/` 的项目使用，默认 Brief 不运行这些脚本、不建 00~07 骨架：

- `new-project-docs.ps1` — 复制模板并替换占位符
- `check-docs.ps1` — 检查必需文件、编号、链接、占位符

非 Windows 手动复制 `references/templates/` 即可。

## 边界

- 覆盖已有 `docs/` 前先问；未经允许不用 `-Force`
- 不猜项目名 / 类型 / 核心动词 / 里程碑
- 不把项目内容写进 skill（skill 只读）
- 结构变更后跑 `check-docs.ps1` 并报告结果
- 设计阶段：`design-stage`；评审 `review`；规划 `roadmap-planning`
- 故事/剧本/世界观文档用 `narrative-docs`；本 skill 只负责玩法、关卡、数值与游戏验收
