---
name: godot-game-runtime
description: Godot 4.x 运行时与工程集成：项目配置、InputMap、AnimationTree 接口、AudioServer 总线、user:// 持久化、headless CLI、测试场景、截图入口与导入/UID 管理。适用于 Godot 项目的运行时搭建、headless 回归、设置持久化、UI/音频接入；不适用于 3D 资产/重定向（game-animation-rig）、打击反馈（game-feel）、战斗数值（game-combat-model）或 UI 视觉规范（ui-baseline）。
---

# Godot 游戏运行时

目标：把 Godot 引擎特有的工程问题收在一层，避免动画、战斗、UI、音频各自重复造运行时。

本 skill 只负责**引擎适配与工程集成**；3D 资产/动画规则用 `game-animation-rig`，打击反馈用 `game-feel`，战斗模型用 `game-combat-model`，UI 视觉规范用 `ui-baseline`。

## 何时使用

- 新建或重整 Godot 项目入口、场景树、InputMap、测试场景
- 接入 AnimationTree、AudioServer、`user://` 设置、headless 回归
- 需要脚本化截图、分辨率矩阵、CLI 测试模式
- 排查「编辑器里能跑、headless 不行」「设置不持久」「音频总线没有声音」「导入后脚本/资源丢失」

不适用：

- 3D 资产坐标、重定向、脚底接触、动画状态机设计 → `game-animation-rig`
- hitstop、震屏、闪白、trail、音效分层 → `game-feel`
- 战斗数值、攻击时间轴、克制预算 → `game-combat-model`
- UI token、组件状态、无障碍 → `ui-baseline`
- 项目文档槽位与验收 → `game-docs`

## 行为

参考型 skill，无主动打断。用户要求搭 Godot 运行时、headless 回归、设置持久化或排查引擎集成问题时使用。

## 核心原则

1. **单一工程入口。** `project.godot` 是唯一工程配置源；主场景、窗口、渲染、音频总线只在这里定义。测试场景是主场景的薄壳，不复制配置；运行参数用命令行显式传入，不靠改项目文件切模式。
2. **输入映射只有一处。** InputMap 要么在项目设置、要么在运行时统一注册，不两处各写一半；键鼠与手柄映射到语义动作，UI 导航/确认/返回单独检查；死区、轴向、组合键写在注册处。
3. **场景树职责分离。** 根脚本只做编排（角色、相机、HUD、音频、测试模式）；战斗结算、表现、HUD 更新分开，HUD 不参与规则；测试模式用显式分支或独立场景，不塞进正常输入路径。
4. **headless 可失败。** headless 不创建音频/渲染依赖；失败用非零退出码，成功打印稳定标记；固定帧/固定步长优先于墙钟时间，断言输出而不是截图；运行器捕获 stdout/stderr 与退出码。
5. **接口稳定。** AnimationTree 状态名、参数路径、clip 名稳定，外部只经适配层；时间缩放、循环、混合输出由适配层统一处理；玩法状态与动画状态分离，资产与状态规则由 `game-animation-rig` 定义。
6. **音频总线。** 先定义总线拓扑再创建播放器；所有播放器显式指定总线；音量、静音、默认值集中管理并立即生效；持久化只存用户偏好；headless 不创建播放器。
7. **持久化与导入。** 用户设置放 `user://`，读取先填默认再覆盖，缺文件/缺键不崩，保存失败可见；测试用独立配置；`.uid`、`.import`、缓存由引擎生成不手改；资源缺失显式报错或 fallback；不写本机绝对路径。
8. **截图与失败。** 截图用窗口模式并固定状态/分辨率、等待渲染帧，记录实际尺寸；截图是证据不是规则；缺场景、节点、总线、clip、输入动作时给可定位错误；fallback 写进文档，失败保留输出不覆盖旧证据。

> 运行时检查参考见 `references/runtime-checklist.md`；完整反模式、失败排查顺序与输出约定见工作区 `.notes/game/godot-game-runtime/`。

## 交接

- 3D 资产/重定向/脚底/AnimationTree 细节 → `game-animation-rig`
- 打击反馈/hitstop/震屏/trail → `game-feel`
- UI token/组件/无障碍 → `ui-baseline`
- 验证计划/证据层级 → `game-validation-design`
- 项目文档/验收矩阵 → `game-docs`
- 实现执行与提交 → `delivery-stage` / `git-commit`

## 边界

- 不写具体项目命令、场景名、数值、路径
- 不替代动画管线、战斗模型、UI 规范
- 不把引擎版本差异写成绝对规则；版本差异放项目适配说明
- 只解决 Godot 运行时与工程集成，不评价游戏内容
