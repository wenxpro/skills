---
name: delivery-stage
description: 交付阶段 playbook：确认设计与规划入口，按工作包实现，过代码审查和改动检查后提交，并更新验收状态。适用于已确认方案的功能、修复、重构交付；不适用于设计决策、方案评审、需求变更、路线图规划、文档集审核。
---

# 交付阶段

目标：把已确认的设计变成可提交、可合并、可验收的改动。

> 阶段顺序与交接见 [references/delivery-runbook.md](references/delivery-runbook.md)。

## 入口

设计/评审/规划已确认后进入。**开工前必须能回答**：验收项与完成标准是什么、依赖是否就绪、要跑哪些检查、写任务是否已在独立 worktree、失败怎么回滚。

任一答不上来：回 `design-stage` / `review` / `roadmap-planning`，不用实现掩盖设计问题。

具体检查清单见 [references/delivery-runbook.md](references/delivery-runbook.md) §1。

不适用：设计决策 → `design-stage`；方案评审 → `review`；跨版本排期 → `roadmap-planning`；文档集审核 → `docs-audit`。

## 推进

按依赖顺序拆工作包，每个能独立验证。**本 skill 只定顺序与归属，不重复执行规则**：

| 环节 | 负责 skill |
|---|---|
| 连续执行、自测、止损 | `execution-loop` |
| 合并前检查 | `code-review` |
| 提交 | `git-commit` |
| 验收状态与偏差 | `implementation-track` |

多仓库顺序见 runbook §4。

## 检查矩阵

| 改动类型 | 必做检查 |
|---|---|
| 行为 / 规则 | 行为测试 + 规则与验收同步 + `code-review` |
| 配置 / 数值 | 配置校验 + 默认值 / 边界 + `code-review` |
| 状态 / 计时 / 随机 | 重开 / 恢复 / 随机复现一致性 + `code-review` |
| 测试本身 | 断言质量、失败路径、`code-review` |
| 文档 | Brief 同步规则/验证说明；System 走 `docs-core` 行为变更三件套；按需 `docs-audit` |
| 跨项目接口 | 生产者检查 + 消费者检查 + 集成计划 + 跨项目交接 |
| 每次提交 | `git-commit` |

具体命令、阈值、样本量放项目规范，不写进本 skill。
阈值该定多严、如何避免门槛自证与形同虚设，见 `verification-gates`。

## 出口

交付结束至少报告：

1. 工作包范围与验收项
2. 实际改动、检查/测试结果与证据
3. 代码审查结论与提交记录
4. 验收状态、未关闭项与需回流事项

## 反模式

- 擅自改设计、范围、优先级；发现冲突回 `design-stage` / `review`。
- 跳过代码审查直接提交；删除失败测试或降低断言。
- 用测试全绿代替审查，或用审查代替测试。
- 没有证据就把验收写成通过。
- 把交付阶段变成状态会议。

## 交接

顺序、输入输出、回退点与各 skill 的调用时机见 [references/delivery-runbook.md](references/delivery-runbook.md)。

本阶段只负责组织：上一阶段是 `design-stage` / `roadmap-planning`，下一阶段是 `feedback-stage`。
具体执行、审查、提交、状态更新分别由 `execution-loop`、`code-review`、`git-commit`、`implementation-track` 负责，本 skill 不重复它们的规则。
