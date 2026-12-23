---
name: rust-conventions
description: Rust 工程约定：workspace 与清单组织、lint 继承、工具链锁定、lib 门面与错误分工、构建缓存与测试发布检查的默认做法及判断表。适用于新建 Rust 项目、给既有项目补工程基线、评审 Cargo 配置；不适用于游戏设计（game-*）、Godot 运行时（godot-game-runtime）、通用交付流程（delivery-stage）。
---

# Rust 工程约定

Rust 生态的工程基线：哪些是官方标准（RFC、edition、SemVer），哪些是社区约定俗成；约定没写进标准，但新项目默认按这套做，能省去重复讨论。本 skill 只放抽象规范；具体数值、路径、版本是机器事实，进项目文件或工作区 `.notes/`，不进这里。

## 何时使用

- 新建 Rust crate / workspace，或给既有项目补工程基线（toolchain、lints、格式化、任务入口）。
- 评审 Cargo 清单、构建脚本、缓存与编译速度问题时需要判断依据。
- 讨论「这项配置该放哪一层」时。

不适用：业务逻辑与算法实现（按项目设计走）、UI 与视觉、游戏设计（`game-*`）、Godot 工程（`godot-game-runtime`）、与语言无关的交付流程（`delivery-stage`）。

## 核心模型：三层落点

| 层 | 放什么 | 例子 |
|---|---|---|
| 本 skill（抽象） | 跨机器成立的方法与判断表 | workspace 组织原则、错误分工 |
| 项目基线（进项目仓库） | 换机器仍成立的项目要求 | `rust-toolchain.toml`、`[workspace.lints]`、`rustfmt.toml`、`clippy.toml`、任务入口（justfile/Makefile/xtask） |
| 本机笔记（工作区 `.notes/<topic>/`，不入库） | 只在这台机器成立的路径、版本、缓存位置 | target 外置目录、wrapper 缓存安装位置、镜像源 |

判断：换一台机器还成立且跨项目通用 → 本 skill；换机器成立但是某个项目的要求 → 项目文件；只依赖本机硬件/网络/版本 → `.notes/`。既通用又具体时，通用部分写 skill 或项目，具象值只在 `.notes/` 留一份、用时先验证。

## Workspace 与清单

- 根 manifest 集中：`[workspace.package]` 放 edition / version / rust-version，`[workspace.dependencies]` 统一依赖版本；成员用 `*.workspace = true` 继承，不在各成员重复写版本。
- `[workspace.lints]` 统一 lint 集，成员写 `[lints] workspace = true` 继承。基线只设 `warn` 级，`deny` 只在 CI 开；新增条目先确认不与存量代码大面积冲突，不默认追加一长串。推荐基线集：`dbg_macro`、`todo`、`unimplemented`、`wildcard_dependencies`；`print_stdout`/`print_stderr` 只给库 crate 且确认无正当输出需求（如二进制启动日志被脚本依赖）时才加。
- `default-members` 收敛默认构建范围：重型成员（GUI 应用、独立工具）排除出内循环默认 `cargo check`，需要时显式 `-p`。
- MSRV 声明 `rust-version` 并在 CI 用最低版本真实验证一遍；声明而不验证等于无限承诺。edition 的下限可作参考（2021 → 1.56，2024 → 1.85），以实际验证为准。
- lockfile 纪律：二进制/应用提交 `Cargo.lock`；纯库不提交（库 lock 只作本地与 CI 缓存之用）。

## API 与错误

- lib 门面：内部模块保持私有，对外通过 `lib.rs` 的 `pub use` 导出门面类型；常用类型再集中到 `crate::prelude` 一并导出。
- 错误分工铁律：库 crate 用 thiserror 定义自己的错误类型；二进制与应用层用 anyhow 快速冒泡。库对外返回 `anyhow::Error` 视为坏味道。
- 对外 enum / struct 默认考虑 `#[non_exhaustive]`，给将来加变体留空间，代价是调用方加通配臂。
- 文档三件套：`//!` crate 级文档、`///` 公共 API 文档、doctest 示例。docs.rs 是事实发布渠道，文档即门面；README 写给使用者看的首页内容。

## 构建与缓存

- 工具链锁定：用 `rust-toolchain.toml` 锁 channel，保证本机、CI、他机 rustc 一致——这是所有构建缓存能命中的前提。CI 侧二选一（读 toolchain 文件或脚本侧显式指定），不要两边各写一套版本。
- target 目录政策：
  - 默认仓库内 `target/` 即可；多 worktree、多项目、频繁重 clone 时外置到仓库外、按项目分子目录，配置放本机（不入项目文件），路径记 `.notes/`。
  - 禁止多个项目共用同一个 target 目录：构建文件锁会把并行构建串行化，一个项目 `cargo clean` 清掉全部缓存。
  - 同一项目的多个 worktree 默认共享同一个 target 目录（「按项目分目录」的本意）；并行构建被锁串行化是已知代价，靠排队构建或包装缓存命中缓解，不得为了避锁给每个 worktree 单开一份长久的 target——每份都要全量落盘一套产物，包装缓存命中也省不了这份磁盘（实测一个项目开 30 个 worktree 专属目录堆了 74G 孤儿）。
  - 例外：确需隔离并行构建时可以临时分开，但创建时必须把「worktree/slug → target 路径」登记在 `.notes/` 或任务记录，worktree 删除时同步删除该专属目录；共享的 target 不随单个 worktree 删除。worktree 的删除动作见 `worktree-workflow`「清理」。
  - 交叉编译按三元组天然隔离（`target/<triple>/`），不必再为单个架构单开目录，除非要隔离磁盘。
  - 体积回收：单个 target 内只增不减——features/profile/目标平台/rustflags 每变一次就多一套新指纹的中间产物，旧的 Cargo 默认不回收（无内置 `gc` 时用 `cargo clean` 或 `cargo-gc` 类工具按过期指纹清理）。重型 GUI 依赖的单个 target 涨到几十 G 不罕见，定期巡检体积（如超过 10G 或占盘份额异常增长时介入），清理前确认没有在跑的构建。
- 跨项目/跨机复用已编译产物：社区方案是编译器包装缓存（sccache 类）。命中条件是 rustc 版本、平台、依赖版本、features、flags 全一致；它与增量编译不可兼得，内循环保增量、CI 与多机用包装缓存。registry 缓存（CARGO_HOME）只存源码下载，与已编译产物缓存是两回事，不要混淆。具体后端与路径是团队/机器配置，进 `.notes/`，本 skill 只定原则。
- build.rs 纪律：保持轻量，写 `cargo:rerun-if-changed`；重型代码生成拆成独立小 crate，改生成器不动业务包重编范围。
- feature 收敛：默认 features 保守，重型可选依赖不进 `default`；警惕 workspace 内 feature 合并放大整包编译面。
- profile 基线（先测基线再调参：构建计时、deps 体积、`cargo tree -d` 去重）：
  - dev 默认不动（incremental 开、codegen-units 默认并行）。例外：给特别重的依赖在 dev 下对单个 package 开 `opt-level = 2`，用编译时间换测试运行时间，测试占比高时划算。
  - release 推荐 `lto = "thin"`、`codegen-units = 1`、`strip = true`；`panic = "abort"` 体积小但失去 unwind——不依赖 `catch_unwind` 的二进制才用。
- 任务入口：justfile、xtask（`cargo xtask`，用 Rust 写任务脚本）或 Makefile 三选一，保持薄、只转发真实命令；已有等价入口（Makefile targets、verify 脚本）时不重复建第二套。

## 测试约定

- 布局：单元测试内嵌 `#[cfg(test)]`；集成测试放 `tests/`；公共 API 用 doctest 兼作测试与文档。
- 内循环求快：按名过滤（nextest 类工具）、全量 clippy 与 doctest 放 CI；集成测试文件不要过度拆分——每个文件生成一个独立二进制并整库链接，拆得越碎测试编译越慢。
- 生态默认选型（收敛而非钦定，按需）：rstest（参数化）、proptest（性质测试）、insta（快照测试）。

## 发布与供应链检查

- 发布前：`cargo publish --dry-run` 自检；cargo-deny 类工具查许可证、安全公告与重复版本，属约定俗成的检查项。
- 依赖更新小步走（定期 `cargo update`），不要攒一次大更新导致整包重编与连环冲突。
- 定期清理未用依赖（cargo-udeps 类工具）：编了不用是最纯粹的浪费。

## 选型默认值

无官方钦定、生态事实默认（引入替代须说明理由）：async 运行时 tokio、CLI clap（derive API）、日志 tracing、序列化 serde。版本下限与具体 feature 是项目决定，写进清单，不进本 skill。
