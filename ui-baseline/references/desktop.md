# 桌面壳：窗口标题栏

## 默认：一行，不要两行

macOS 桌面应用（Tauri / Electron 等壳）默认用一体化标题栏：系统红绿灯按钮、
应用顶栏工具在同一行。不要用原生标题栏再加一条自绘顶栏，那会多出一整行高度，
并与系统标题文字重复。

## 配置

以 Tauri v2 为例（Electron 对应 `titleBarStyle: "hiddenInset"`）：

```jsonc
{
  "titleBarStyle": "Overlay",   // 不要 Visible（默认，单独一行），也不要 decorations:false
  "hiddenTitle": true,          // 不显示系统标题文字，标题自己在顶栏里写
  "trafficLightPosition": { "x": 16, "y": 25 }  // y 按红绿灯所在那一行的控件中心定，不是整条顶栏的几何中心
}
```

前端顶栏必须自己提供拖拽区域，否则窗口拖不动：

```html
<header data-tauri-drag-region="true">…</header>
```

左侧内容让位红绿灯：顶栏左内边距至少 80px（红绿灯从 x≈16 起、宽约 52px），
窄屏抽屉模式同样要让位，不要在 12px 边距处放第一个按钮。

## 业内惯例数值

红绿灯下移对齐同行控件是通行做法，数值集中在很窄的范围。OpenCode 桌面源码
（`shell/view/chrome.rs` 的 `mac_titlebar`）与 DeepSeek Harness 的 Electron
主进程（`hiddenInset` + `trafficLightPosition: {x: 16, y: 18}`，侧栏顶部
52px 条同时作拖拽区）是两个独立实现的同一套约定：

| 场景 | 顶栏带高 | 红绿灯位置 (x, y) |
|---|---|---|
| 顶部标签行（OpenCode） | 36pt | (14, 约 15) |
| 侧栏头行（OpenCode） | 48pt | (20, 25) |
| 设置窗（OpenCode） | 42pt | (14, 14) |
| 侧栏顶条（DeepSeek Harness） | 52px | (16, 18) |

即 x 多在 14~20，y 随同行控件行走。Tauri 顶栏较低（约 40~50pt）时取 x=16、
y 按同行中心折算（常见 14~25）即可，不要停在系统默认位置（贴着原生标题栏）。

## 取舍与坑

- `Overlay` 的已知限制：窗口未聚焦时不能靠拖标题栏移动（Tauri 上游限制），
  聚焦后正常。这是同类桌面应用（含 OpenCode）的普遍取舍，可接受；
  不接受的替代方案是保留原生标题栏并去掉自绘顶栏，而不是自己仿红绿灯。
- 不要用 `decorations: false` 加自绘假红绿灯：失去系统关闭/最小化/全屏、
  无障碍与系统主题行为，收益为零。真要全自定义窗口按钮时才走这条路，并补齐键盘可达。

## 拖拽区与浮层约定

- 拖拽只在顶栏行上声明一处（Tauri `data-tauri-drag-region`，Electron `-webkit-app-region: drag`），不散落到各组件。
- 拖拽行内的按钮、输入、链接、`[tabindex]` 元素自动豁免，不触发拖动（全局兜底规则，不要逐个组件打补丁）。
- 弹窗、菜单等浮层必须渲染在拖拽行之后（portal 到根节点后序位置），否则几何上被拖拽行盖住、点不动。
- 新增顶栏行时同步登记清单：漏标是窗口拖不动，误标是控件点不动，两头必踩其一。

## 窗口状态恢复与全屏放松

- 大小、位置、最大化状态存盘，首帧即恢复到保存值：避免红绿灯跳位与二次绘制（Tauri 用 `tauri-plugin-window-state`，Electron 用同类状态库）。
- macOS 全屏会隐藏红绿灯：监听全屏状态，把左侧避让从让位值降到常规边距，退出全屏恢复（DeepSeek Harness 从 84px 放到 12px；Tauri 侧用 `onResized` + `isFullscreen()` 同步即可）。

## 验证

浅色/深色各截一张顶栏状态截图：红绿灯与顶栏首个元素不重叠、垂直居中；
拖动顶栏空白处可移动窗口；顶栏内按钮与输入框可正常点击和输入；
改窗口大小/位置后重开应恢复上次状态；全屏时左侧不留空缺。
