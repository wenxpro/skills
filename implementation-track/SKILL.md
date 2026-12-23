---
name: implementation-track
description: 验收跟踪与偏差记录：Brief 用 README/MVP 验证项，System 用状态（◻/🔄/✅/❌）、四段式偏差、证据阶梯、最小 fake 接口。适用于 Brief/MVP/M1 的实现推进与进度汇报；不适用于 Spec/验收创建（game-docs）、规划（roadmap-planning）、结果分类/回流（feedback-stage）、连续执行（execution-loop）。
---

# 实现跟踪（验收 + 偏差）

目标：每个验收项/验证目标状态可查、每个实现偏差可追溯、设计文档与实现同步演进。

> 个人/团队偏好（验收表位置、状态标记、偏差格式）在 `standards.md`；文档档位按 `docs-core` 的 Brief/System 判据选择，默认 Brief。

## 文档 profile

先判断项目使用哪套文档，不要混用：

| 文档结构 | profile | 验收依据 |
|---|---|---|
| 少量主题文档（Brief：README / DESIGN / MVP 等） | **brief** | README / MVP 的验证命令与预期；测试输出、CI 与提交即可作证据，不强制 `AC-*` 矩阵 |
| `docs/00-README.md` + 00~05、07 | **game** | `03-acceptance.md` 的验收跟踪 + `AC-*` 用例 |
| PRD + 设计文档（可选包级 `DESIGN.md`） | **software** | PRD / 设计文档 / 验证清单 |
| 不确定 | — | 先问用户，不要猜 |

本 skill 只更新状态与偏差，不改验收判定标准。

## 何时使用

- 开始/完成一个验收项或 Brief 验证目标
- 实现中发现设计文档与实现冲突
- 汇报「做到哪了」「还剩什么」
- 版本收尾前核对验收清单

不适用：当前 Spec / 验收的创建（game：`game-docs`；software：`software-docs`；Brief：`docs-core` 或领域 docs）、分期规划（用 `roadmap-planning`）、代码梳理（用 `code-digest`）、文档审核（用 `docs-audit`）。

## 操作顺序

1. 界定当前任务（对应哪个验收项）
2. 确认验收标准
3. 实现与测试
4. 更新验收状态
5. 记录偏差（如有）
6. 汇报状态

## 第一步：界定当前任务

写下来：本次实现对应哪个验收项（System 用编号；Brief 写任务与验证目标）、依赖项是否就绪。验收判定标准在第二步确认。

## 第二步：确认验收标准

动手前先读，不凭记忆：

1. 验收跟踪位置与当前状态：brief 读 README/MVP 的验证项与进度；game 读 `03-acceptance.md` 的「验收跟踪」；software 读验收槽位（有包级状态再看包级）
2. 对应规则与实现决策：brief 读 README/DESIGN 当前规则；game/software 读 Spec / 设计文档的规则与验证清单
3. 验收判定标准：brief 读可执行验证命令与预期结果（不强制 `AC-*`）；game 读 `03-acceptance.md` 的 `AC-*` 预期；software 读验收槽位的 `AC-*` 与设计文档验证清单原文

## 第三步：实现与测试

1. 实现遵循对应设计文档（技术选型/架构已定）；实现级问题按第五步记录偏差
2. 测试纪律（见 `standards.md`）：隔离环境、不读真实配置、全绿才算过
3. 测试覆盖验收判定标准：先写能证明「验收项成立」的用例，再写边界

## 第四步：更新验收状态

1. 状态标记：◻ 未开始 / 🔄 进行中 / ✅ 通过 / ❌ 失败（附原因）
2. 更新位置：brief 更新 README/MVP 对应验证项（没有承载位置时只在汇报/提交记录里写明，不新建跟踪文档）；game 更新 `03-acceptance.md` 的「验收跟踪」；software 更新验收槽位（有包级状态再一并更新）
3. 部分覆盖时标 🔄 并注明已覆盖/未覆盖部分

## 第五步：记录偏差（实现与设计冲突时）

System 模式四段式记录：

1. **现象**：实现时暴露的问题（可复现）
2. **判断**：违反哪条设计原则/验收项（引用对应编号，不另起编号）
3. **修复**：实际怎么改
4. **回写**：结论性偏差回写对应设计文档（带日期/版本锚点）；实现层细化不回写，留待评审

处理原则：Brief 模式把结论性偏差直接回写 DESIGN/README 对应规则（带日期/版本锚点），过程性偏差放汇报/提交，不新建偏差表；System 模式按上面四段式写入对应位置。能回写的回写对应设计文档，不能回写的留待评审；不擅自改设计结论。

## 第六步：汇报状态

输出：本次完成（System：验收项编号；Brief：任务/验证目标 + 状态）、测试结果、偏差记录（如有）、下一步（按依赖链的下一验收项/任务）。

> 优先级语义（System）见 `docs-core`；功能/包用 `High / Medium / Low`。

## 交接

- 交付阶段：由 `delivery-stage` 组织；结果回流用 `feedback-stage`
- 验收矩阵由 `game-docs`（或 `software-docs`）创建；Brief 用 README/MVP 验证项；本 skill 只更新状态与偏差，不重写规则/验收判定
- 代码审查/合并前检查结果由 `code-review` 产出；本 skill 只更新状态与偏差
- 连续执行到目标用 `execution-loop`；本 skill 负责状态与偏差
- 结果分类/回流用 `feedback-stage`；本 skill 只更新状态与偏差
- 跨会话交接用 `session-handoff`；本 skill 提供状态与偏差作为事实源
- 跨版本规划由 `roadmap-planning` 负责；本 skill 不排期
- 偏差若改变设计结论，回到对应文档 skill（game：`game-docs`，本机详细流程见 `.notes/game/game-docs/workflow.md` 的「变更与维护」；software/Brief：回写 DESIGN/README 对应规则）

## 边界

- 不擅自扩大范围：验收项之外的功能改动先问用户
- 偏差记录是过程不是结论：结论性的设计问题回写设计文档，跟踪只留过程与状态
- 验证用的 key 与真实配置不入库、不落命令历史（与 `topic-research` / `code-digest` 同一纪律）
