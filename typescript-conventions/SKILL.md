---
name: typescript-conventions
description: TypeScript/TSX 工程约定：用类型让非法状态写不出来（判别联合、品牌类型、穷尽检查、边界解析、schema 派生类型，禁止随意 as 与 any），配真实测试与结构化日志。适用于读写 .ts/.tsx、评审类型与模块接口；不适用于 UI 规范（ui-baseline）、后端设计（backend-design）、Rust（rust-conventions）、代码审查流程（code-review）。
---

# TypeScript 工程约定

目标：优先让非法状态在类型层写不出来；外部数据只在边界验证一次，进入内部后信任类型；用真实测试与结构化日志兜住运行行为。

## 何时使用

- 读写 `.ts` / `.tsx` 文件
- 设计或评审类型、函数签名、模块接口
- 修复 `any` / `as` 泛滥、可选字段袋、边界数据未验证

不适用：

- 视觉与交互规范 → `ui-baseline`
- 服务/接口/数据/安全设计 → `backend-design`
- Rust 工程约定 → `rust-conventions`
- 代码审查流程与合并前检查 → `code-review`
- 项目已有框架或团队约定时，以项目约定为准

## 行为

参考型：读写 TS/TSX 或评审类型时执行，不主动打断。

## 建模规则

| 规则 | 做法 | 避免 |
|---|---|---|
| 判别联合 | 用 `kind` 字面量判别变体，不可能状态写不出来 | 一堆可选字段拼成的袋子 |
| 品牌类型 | 用品牌化原始值区分语义，品牌由验证过的类型守卫产生 | 用 `as` 硬转出品牌类型 |
| 构造式建模 | 让非法值构造不出来（非空用 `[T, ...T[]]`、偶数长度用 `[T, T][]`、区间用 `start + duration`） | 运行时守卫兜底或寄望类型细化 |
| 最简全类型 | 先保留操作都成立的 `T[]`；只有松散类型逼出 `!`、cast 或「不会发生」异常时才加强 | 为「以后可能」提前引入非空/细化类型 |
| 对象参数 | 传对象参数，参数顺序自文档化 | 1–2 个以上无名的位置参数；热点路径（逐帧渲染、分词器、解析器）例外 |
| 类型派生 | 先查 `Pick` / `Omit` / `Parameters` / `ReturnType` / `Awaited` / `typeof` | 重复声明形状相近的新 interface |

## 边界与守卫

- 外部输入是 `unknown`，不是 `any`。
- **schema 先于手写守卫**：仓库已有运行时 schema 库时，用它解析并推导类型（如 `z.infer`）；没有再写守卫。
- **禁止随意 `as`**：每个 `as` 都是潜在运行时崩溃；验证后才能转，优先 `satisfies`（校验值但不放宽字面量类型）。
- **边界只解析一次**：数据进入系统处解析成命名领域类型；`Record<string, unknown>` 到此为止；内部信任类型。
- **类型守卫必须真的验证**：命名为 `isX` / `hasX`；说谎的守卫比 `as` 更危险。
- **收窄优先级**：判别式 `switch` > `in` > `typeof` / `instanceof` > 用户定义类型守卫 > `as`。
- **穷尽检查**：默认分支写 `const _exhaustive: never = x;`，新增变体时编译报错。

## 运行与测试

- **不 mock 能真实运行的东西**：优先框架的真实测试原语与泄漏/清理检查；UI 在运行中的构建里验证；只 mock 本地跑不了的东西。
- **结构化遥测**：用带上下文的日志器记录可定位问题的 id 与字段；发布代码不留 `console.log`。
- 错误、状态重置、并发等高风险路径按 `code-review` 的检查表补验证；测试写法遵守 `tdd`。

## 反模式

- 用 `any`、`as unknown as X` 或 `@ts-ignore` 消音
- 用可选字段堆出一个对象表示多种状态
- 手写逐字段类型守卫却不用仓库已有的 schema 库
- 在多个层重复解析同一份外部数据
- 类型守卫返回 true 却没检查它声称的字段
- 用 `as` 代替 `satisfies`
- 只测 mock，不触达真实集成
- 发布代码中裸用 `console.log`

## 交接

- 测试先行与回归 → `tdd`；缺陷定位 → `diagnosing-bugs`
- 合并前审查 → `code-review`
- UI/组件规范 → `ui-baseline`
- 服务端/接口/数据/安全 → `backend-design`
- 跨项目接口登记 → `cross-project-integration`
