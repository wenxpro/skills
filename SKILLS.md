# Skill 索引

> 本文件由 `tools/gen-readme-index.sh` 从各 SKILL.md 的 `description` 首句生成，勿手改。分类由顶层分组目录决定（分组顺序与显示名在脚本内维护）；新增 skill 放进对应分组后运行 `bash tools/gen-readme-index.sh` 重新生成，CI 会校验同步。README 只做任务导航。

<!-- BEGIN GENERATED: skill-index -->
### 阶段流程

| Skill | 定位 |
|---|---|
| `delivery-stage` | 交付阶段 playbook：确认设计与规划入口，按工作包实现，过代码审查和改动检查后提交，并更新验收状态 |
| `design-stage` | 设计阶段 playbook：选择调研/代码/文档/验收输入，定体验架构、职责边界、图设计（上下文/生命周期/时序）与文档规则，过评审后交给规划 |
| `feedback-stage` | 反馈阶段 playbook：收集测试、试玩、审查与文档证据，区分通过/失败/偏差/过时，更新验收状态并回流到设计、规划或修复 |

### 执行与提交

| Skill | 定位 |
|---|---|
| `execution-loop` | 连续执行闭环：一次确认目标/DoD/约束，之后连续执行、自测、提交、更新跟踪，只在真实阻塞时停 |
| `git-commit` | Git 提交（单仓库/多仓库）：按 Conventional Commits 生成 message，直接提交推送；提交身份缺失时从同机兄弟仓库沿用（不改全局、不询问）；多仓库按仓库分组、分别提交推送、记录部分失败与跨仓库一致性 |
| `rust-conventions` | Rust 工程约定：workspace 与清单组织、lint 继承、工具链锁定、lib 门面与错误分工、构建缓存与测试发布检查的默认做法及判断表 |
| `secret-handling` | 密钥与凭据处理：凭据、token、密码、私钥、连接串只存安全存储与引用，不出现明文于代码/配置/日志/命令/对话/截图，输出默认脱敏；复用宿主或系统已有凭据，测试用隔离配置；怀疑泄露时先止损轮换再清理与复扫 |
| `tdd` | 测试先行（TDD）：先写会失败的回归/行为测试，再写最小实现，约定测试 seam、垂直切片与测试反模式；测试路径不现实时明说并改用最近的可行检查 |
| `typescript-conventions` | TypeScript/TSX 工程约定：用类型让非法状态写不出来（判别联合、品牌类型、穷尽检查、边界解析、schema 派生类型，禁止随意 as 与 any），配真实测试与结构化日志 |
| `worktree-workflow` | 任务读写分流与 Git 工作树：只读讨论/调研留主工作区，任何写任务默认独立 worktree + 短分支，主工作区只做集成与验证 |

### 审查与验证

| Skill | 定位 |
|---|---|
| `code-review` | 代码审查与合并前检查：审查 diff/实现，输出必须修/建议修/可选的问题与测试结果；按改动类型列出必须跑的检查（配置校验、重开一致性、UI 数量与刷新频率、内容表、性能），修复后复跑 |
| `diagnosing-bugs` | 困难 bug 与性能回退的诊断：先造会变红的紧反馈环，复现并最小化，排序可证伪假设，单变量取证，修根因而非加护栏，补回归测试并清理 |
| `docs-audit` | 文档集审核：交叉引用、术语一致性、翻译腔、版本锚点、验证表述、图表、重复、数字、实现后漂移、ID 覆盖、过时内容归档；System 多文档走完整清单，Brief 1~4 份主题文档只做轻量抽查 |
| `review` | 通用多角色评审：决策问题、角色意见、条件与行动项、证据、active/archive 索引 |
| `verification-harness` | 项目级验证能力：为项目生成本地 verify 应用验证 skill 与功能地图（启动/体检/驱动/取证/清理），并定期维护防漂移 |

### 文档体系

| Skill | 定位 |
|---|---|
| `docs-core` | 通用文档规则：默认 Brief 轻量（少量主题文档 + 单一事实源 + 硬预算），仅命中承诺/协作/不可逆/举证边界时升级 System 7 槽位（入口/假设/规则/验收/决策/证据/检查） |
| `game-docs` | 游戏项目文档：默认 Brief 轻量（一页 Run Brief + 当前里程碑的规则/最小验收，可配合少量主题文档）；仅命中承诺/协作/不可逆/举证边界时展开完整体系（GDD、验收矩阵、ADR、试玩） |
| `narrative-docs` | 长剧本/叙事项目文档：默认 Brief 轻量（Story Brief + 当前阶段必要的结构/场景文档）；长篇、分支或正式协作时按 docs-core 7 类槽位展开 World Bible、Character Bible、Structure、Scene Cards、Voice Guide、Continuity、Revision、Read-through |
| `software-docs` | 软件项目文档：默认 Brief 轻量（1~4 份主题文档 + 硬预算）；命中承诺/协作/不可逆/举证边界时按 docs-core 7 槽位展开 PRD、架构、接口、数据、安全、运行手册、验收、ADR 与证据模板 |

### 设计方法

| Skill | 定位 |
|---|---|
| `backend-design` | 后端/服务运行时设计：部署与故障域、对外接口约定、数据模型、威胁建模、可靠性 |
| `experience-architecture` | 产品体验架构：用一页 Experience Map 定义屏幕、导航、状态所有权、生命周期、入口/退出与延后项；在新增模式/屏幕/入口前做触发检查 |
| `responsibility-design` | 职责驱动设计：设计阶段定义上下文、模块所有权、依赖方向、接口与状态边界；实现/重构阶段识别边界违规、组合根膨胀与行为保持重构；轻量 DDD，不默认聚合根/仓储/事件总线 |
| `roadmap-planning` | 跨版本演进规划：Brief 可轻量分期，其余按依赖链归入 MVP/V1/V2 或 M0/M1/M2，含 M/W 两层映射，定优先级与落点 |
| `ui-baseline` | 前端/UI 设计基线：语义 token、组件状态、屏幕规格、平台规范、无障碍、桌面窗口壳与控件归属、布局调整及评审检查表 |

### 游戏

| Skill | 定位 |
|---|---|
| `game-ai-design` | 游戏 AI 设计：感知、目标选择、推进/撤退、难度、反制与可读性；不锁血/不偷资源/不超视野 |
| `game-animation-rig` | 3D 角色/骨骼/动画管线：资产坐标与 scale、重定向、Hips Y、脚底接触、动画状态机、武器挂点、接触帧事件、移动/转身表现 |
| `game-audio` | 游戏音频架构：Master/分组总线、SFX 与音乐路由、运行时合成音、循环接缝、混音与音量/静音持久化、voice 管理、headless 跳过 |
| `game-choice-consequence` | 选择与后果系统：选择节点、状态标记、信息差、延迟回访、结局收敛、道德/经济后果、内容表 |
| `game-combat-model` | 战斗模型设计：角色差异化、攻击时间轴、TTK/命中数、克制预算、对决矩阵、支配性与确定性模拟 |
| `game-feel` | 游戏打击与反馈：contact 帧对齐、hitstop、镜头震动、闪白、trail、音效/震动分层与可读性预算 |
| `game-roguelite` | Roguelite 单局与构筑：单局节奏、奖励/升级、构筑轴、进化条件、内容池、局内/局外进度、确定性种子 |
| `game-stealth` | 潜行与风险设计：检测模型、警戒状态、遮挡/噪音、潜行手段、风险资源、追逃与失败恢复、可读性 |
| `game-systems-balance` | 系统平衡设计：战斗/经济/成长/难度/掉落的基准值、P50/P90、支配性与敏感性分析、调参矩阵 |
| `game-validation-design` | 游戏机制验证设计与机制测试：模型假设、变量/控制、指标、失败判据、反事实、证据层级与决策规则；L0–L4 测试层、fixture、场景矩阵与 testbed |
| `godot-game-runtime` | Godot 4.x 运行时与工程集成：项目配置、InputMap、AnimationTree 接口、AudioServer 总线、user:// 持久化、headless CLI、测试场景、截图入口与导入/UID 管理 |
| `level-encounter-design` | 关卡与遭遇设计：目标/路线/出生/掩体/视野/节奏；对局地图优先旋转对称（默认 180°）、首个可玩切片单一目标、可读接战 |

### 调研与跟踪

| Skill | 定位 |
|---|---|
| `code-digest` | 代码库梳理：git 历史 + 语义记录建演进时间线，文档先行读源码，防遗漏防过时，编号决策核对 |
| `implementation-track` | 验收跟踪与偏差记录：Brief 用 README/MVP 验证项，System 用状态（◻/🔄/✅/❌）、四段式偏差、证据阶梯、最小 fake 接口 |
| `session-handoff` | 会话边界与外部记忆：判断继续当前会话还是新开窗口，用一页 handoff 外置目标、状态、决策、下一步、约束与验证；新会话先复述再验证 |
| `topic-research` | 外部课题调研：生态全景、多入口交叉验证、假设与验证分离、证据分级 |

### 元工具

| Skill | 定位 |
|---|---|
| `expert-reframe` | 陌生或不熟悉领域的单入口：先审题纠偏，再用领域术语重述问题，给出该领域标准流程、关键决策、常见失败模式与验收判据；不确定事实先查一手来源，确认后在同一会话继续执行或路由到已有领域 skill |
| `human-writing` | 中文写作与改稿：让软件、游戏与一般长文像知情者在说话 |
| `recurrence-guard` | 纠错与防复发：同一错误再次出现、用户指出“又错了/上次也这样”，或错误跨设备、跨会话复发时，先把纠正落到回归测试、脚本/CI、项目 README、工作区 .notes 或 skill 规则并验证生效，而不是只修这一次；适用于重复失败、跨设备/新会话回归、发布后纠错落盘；不适用于单次普通 bug 修复（execution-loop）、项目里程碑反馈（feedback-stage）、通用会话交接（session-handoff）、skill 仓库审核（skill-audit） |
| `skill-audit` | Skills 仓库审核：抽象分层、结构、触发边界、主动行为/干预策略、术语一致性、交叉引用、职责重叠、合并/拆分评估，以及行为评估/证伪；skills 项目合并到 main 前默认自检 |
| `verification-gates` | 可度量门槛的设计与审计：把「看起来对」变成「可独立验证」，定容差分级（0 容差/数学上界/措辞不限）、门槛的独立性与自动执行、以及门槛覆盖范围与不覆盖范围的声明 |

### 集成与诊断

| Skill | 定位 |
|---|---|
| `cross-project-integration` | 跨项目协作设计：一项能力由两个以上仓库、团队或发布节奏共同交付时，定义上下游、接口登记、依赖矩阵、冻结与集成计划、生产者/消费者检查与跨项目交接 |
| `llm-integration` | LLM 调用集成：模型档探测、受约束输出、失败降级、回放与高频选型 |
| `network-fetch-diagnosis` | 大规模拉取 Git 仓库失败时的诊断与绕行：区分 DNS 给错地址、代理方向错误、长连接被限流、packfile 不支持续传四类根因；按目标站点分流 GitHub/Gitee；用 API 归档、CONNECT 代理固定 IP、缩小传输量三类绕行方案取回代码 |

<!-- END GENERATED: skill-index -->
