---
name: game-ai-design
description: 游戏 AI 设计：感知、目标选择、推进/撤退、难度、反制与可读性；不锁血/不偷资源/不超视野。适用于对手/敌方/Boss AI；不适用于 LLM 接入（llm-integration）、动画/VFX、完整 GDD（game-docs）。
---

# 游戏 AI 设计

目标：AI 应制造**可归因、可反制**的压力，而不是靠作弊或随机送。

本 skill 负责 AI 行为原则与公平性；LLM 接入用 `llm-integration`，平衡用 `game-systems-balance`，测试分层见 `game-validation-design`。

## 何时使用

- 对手 AI、敌方小队、Boss/遭遇 AI
- 感知、目标选择、推进/撤退、重新集结
- 难度分级、AI 强度、反制与可读性
- AI 公平性/作弊检查

不适用：

- LLM API/模型接入 → `llm-integration`
- 动画/VFX/最终表现
- 完整 Spec/验收 → `game-docs`
- 纯数值平衡 → `game-systems-balance`

## 行为

无主动打断。用户要求设计/审计游戏 AI 时使用；不主动评价日常动画或单次行为。

## 核心原则

1. **同规则。** AI 与玩家使用同一套移动、攻击、资源、视野规则；不锁血、不偷资源、不超视野。
2. **感知有限。** 有视野、距离与延迟；不做全知 AI；信息优势要显式设计并披露。
3. **目标可解释。** 目标选择有优先级（目标、威胁、距离、血量、角色）；玩家能理解它为什么打这个目标。
4. **有推进也有撤退。** 不自杀、不永久待机、不无限追击；低血量或不利组合要撤退、重新集结。
5. **难度靠决策，不靠作弊。** 调反应时间、协同、进攻性、失误率等可观察行为，不调隐藏数值；目标区间与调参见 `game-systems-balance`。
6. **可读、可反制。** 意图有前兆；不瞬间反应或完美集火；强势行为有代价、冷却或克制，给玩家反制窗口。
7. **失败可归因。** 玩家输应能说出是抢点、目标选择、走位还是数值；在最低测试层验证（静态 dummy → 脚本场景 → 完整对局），不在完整对局里调单条行为。

> 本机实战审计清单、反模式与 AI 规格模板见工作区 `.notes/game/game-ai-design/`。

## 交接

- 测试分层：`game-validation-design`
- 难度目标/调参：`game-systems-balance`（AI 行为与公平性归本 skill）
- 地图/遭遇：`level-encounter-design`
- 战斗模型：`game-combat-model`
- Spec/验收：`game-docs`
- LLM 接入：`llm-integration`

## 边界

- 不写项目具体数值/行为参数；写项目文档
- 不替代 `game-docs` 的 Spec/验收
- 不做动画/VFX 实现
