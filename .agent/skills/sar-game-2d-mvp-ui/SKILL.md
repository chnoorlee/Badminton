---
name: sar-game-2d-mvp-ui
description: 用于轻量小游戏 UI 稿 `ui.json`：声明五层UI骨架 bg/stage/hud/controls/overlay 五层结构，以及 BG、HUD、Controls、Overlay 四类 UI 信息，不承载主舞台玩法对象设计。支持 6 种组件（container/image/label/button/progress/joystick）、中心坐标系、安全区与可见性规范。使用场景：`MVP.md` 已确定，需要基于玩法方案确定 UI 层级、控件与弹窗布局时。
---

# 小游戏 MVP UI 骨架填充

## 输入
- `src/game-plan/MVP.md`：玩法定义、系统设计、程序化视听方向
- `src/game-art/ui.json`：已存在的五层骨架（待填充）
- `MVP.md` 产品定位章节给出的 `GAME_WIDTH` / `GAME_HEIGHT`

## 输出
填充 `src/game-art/ui.json`：负责划分游戏层级，并设计 `layer_hud`、`layer_controls`、`layer_overlay` 三个 UI 层中的UI控件。

## 设计来源（按优先级）

判断本次 UI 来源；命中方式一、方式二（或两者组合）时，**不要自行设计 UI 布局**，只把已给定的视觉/布局忠实翻译成 `ui.json`。

> **方式一与方式二通常组合使用**：incut（Figma 转码）提供精确的坐标、尺寸与切图 URL；UI 截图提供组件的语义理解，尤其用于识别 `progress`、`joystick` 等 incut 没有直接封装、需要由多个节点组合判定的复合组件。
>
> **协同优先级**：坐标 / 尺寸 / 切图 / 颜色以 incut 为准；组件类型与玩法语义以 UI 截图为准。两者冲突时，以 UI 截图体现的最终视觉与玩法语义为准，再回到 incut 提取相应精确数据。

### 方式一：UI 截图（提供"语义"）
UI 截图有两种来源，二者等价使用：
- **用户上传**：在开始之前必须先告知用户游戏宽高比 `GAME_WIDTH : GAME_HEIGHT`（来自 `MVP.md`），并要求所上传 UI 截图的宽高比与之一致；不一致需让用户重传或裁切，不要靠自己拉伸适配。
- **incut 提供的 Figma 原图**：incut 转码结果通常会附带 Figma 设计稿原图（整页或单 frame 截图）；此时直接以该原图作为 UI 截图，无需再向用户索要。

截图用法（不区分来源）：
1. 主要用于理解每个视觉块对应的**游戏组件类型**——尤其是 incut 不会直接给出的复合控件：`progress` / `joystick` / `button`
2. 不要新增、删减、重排截图中没有的元素；截图未体现的视觉/玩法对象不要补到 `ui.json`。

### 方式二：通过 Figma 转码结果（incut）获取 UI 布局信息（提供"精确数据"）
1. 直接理解 incut 产物的布局数据，获取准确的节点坐标、尺寸、切图 url 等信息。
2. 结合 UI 截图，正确填写每种 UI 组件的参数（注意：像 `progress`、`joystick`, `button`等组件，incut 中并不是封装好的节点，而是一批节点的组合，需要根据截图与 incut 一起理解，正确合并并填写参数）。
3. 需要把 incut 产物的坐标换算为本骨架的中心坐标系，并按比例放大至游戏的设计尺寸 `GAME_WIDTH x GAME_HEIGHT`。
4. 注意，incut 产物的节点如果有切图 url，那么需要在 `asset-list.json` 中注册该切图 url；如果没有切图 URL，但是有背景色（纯色或渐变），则使用 canvas2d 绘制程序化素材并使用，也需要在 `asset-list.json` 中注册该程序化素材的 url，并在 `canvas-image-manager.ts` 中进行绘制（注意圆角等参数）。
5. 不要在 incut 之外添加装饰节点或重排层级。

### 组合使用流程（推荐路径）
1. 以 incut 节点树为骨架，逐节点确定 id / 坐标 / 尺寸 / 切图 URL（或纯色/渐变 → 程序化素材）。
2. 对照 UI 截图判定每段节点的**语义角色**, 并映射到游戏UI组件上（image, button, label, progress, joystick）
3. 把识别结果分配到对应 UI 层级（HUD / Controls / Overlay），按本文件后续硬约束做最终校验。

### 方式三：自行设计（兜底）
仅当方式一、方式二都没有信息可用时，才基于 `MVP.md` 自行设计 UI 布局，按本文件后续硬约束执行。

### 例外：透明触摸区域
若游戏需要透明触摸区域（例如全屏点击/滑动玩法），但 Figma 与 UI 截图中都未体现，需在 `layer_controls` 额外补一个透明触摸区域；这是方式一/方式二中**唯一**允许补充的元素，不要借此扩展其他视觉节点。

## 硬约束

### 轻量化边界
- `ui.json` 不是完整游戏画面设计稿，不要在其中涉及关卡、角色、敌人、道具、投射物、地形、棋盘、路径、粒子、场内特效或大量装饰物。
- `ui.json` 只做两件事：
  1. 保留初始项目中的容器层级：`layer_bg` / `layer_stage` / `layer_hud` / `layer_controls` / `layer_overlay`
  2. 声明 BG、HUD、Controls、Overlay 四个 UI 层的控件、图片、文本、按钮、进度条、摇杆和必要弹窗。
- 主舞台内容必须在代码中基于 `MVP.md` 和 `asset-list.json` 动态或初始化构建，不放进 `ui.json`，如果某个元素会参与玩法、碰撞、移动、生成销毁、路径计算、状态切换或对象级输入，它就不属于 `ui.json`。

### 屏幕尺寸
- 从 `MVP.md` 读取 `GAME_WIDTH` / `GAME_HEIGHT`
- 将 `ui.json` 中的 `__GAME_WIDTH__` / `__GAME_HEIGHT__` 全部替换为实际数值
- 交付物中不允许残留占位符

### 坐标系
- 原点在父容器中心，向上为正 y，向右为正 x
- 所有节点 `x / y` 为相对父容器中心的局部坐标
- 不可当作屏幕左上角绝对坐标

### 边界约束
- 节点 `x / y` 无需强制落在 `[-GAME_WIDTH/2, GAME_WIDTH/2] x [-GAME_HEIGHT/2, GAME_HEIGHT/2]`
- 校验标准：节点最终包围盒在父容器内合理可见
- 根层节点换算到屏幕后，最终可视区域不得超出屏幕边界
- 背景层允许少量出血式外扩，需在 `desc` 说明
- `label` 的 `font_size` 必须 < `height`

### 安全区 / 留白
- 常驻 HUD 距屏幕边缘 ≥ 24
- 主按钮距屏幕底边 ≥ 40
- Overlay 核心内容不贴边
- 同层关键节点保留基本间距

## 组件类型（仅支持以下 6 种）

| 类型 | 说明 |
|------|------|
| `container` | 容器，不参与渲染 |
| `image` | 图片节点，尺寸 >= 32x32 |
| `label` | 文本节点 |
| `button` | 按钮，文案用子 `label` 实现 |
| `progress` | 进度条，统一用该类型 |
| `joystick` | 虚拟摇杆，统一用该类型 |

> 不允许用其他类型或手工拼装替代。

## 组件示例

```json
// container
{ "id": "score_container", "type": "container", "x": -250, "y": 600, "width": 200, "height": 40, "desc": "分数容器", "children": [] }

// image
{ "id": "icon_score", "type": "image", "x": -80, "y": 0, "width": 40, "height": 40, "asset_id": "icon_score", "desc": "分数图标", "children": [] }

// label
{ "id": "score_label", "type": "label", "x": -250, "y": 600, "width": 200, "height": 40, "text": "分数: 0", "color": "#ffffff", "alpha": 1, "font_size": 28, "font_family": "sans-serif", "desc": "当前分数", "children": [] }

// button（文案必须用子 label）
{ "id": "btn_start", "type": "button", "x": 0, "y": -100, "width": 200, "height": 60, "asset_id": "btn_primary", "desc": "开始按钮", "children": [
  { "id": "btn_start_text", "type": "label", "x": 0, "y": 0, "width": 160, "height": 40, "text": "开始游戏", "color": "#ffffff", "alpha": 1, "font_size": 28, "font_family": "sans-serif", "desc": "开始按钮文字", "children": [] }
] }

// progress
{ "id": "hp_bar", "type": "progress", "x": -200, "y": 0, "width": 160, "height": 24, "frame_asset_id": "ui_hp_bar_frame", "fill_asset_id": "ui_hp_bar_fill", "direction": "horizontal", "min": 0, "max": 100, "value": 80, "desc": "生命值进度条" }

// joystick
{ "id": "joystick_move", "type": "joystick", "x": -250, "y": -500, "width": 150, "height": 150, "bg_asset_id": "joystick_bg", "thumb_asset_id": "joystick_thumb", "desc": "移动摇杆" }
```

## 节点扩展字段
- 通用：`desc`（用途说明）、`hide`（首帧隐藏，bool）
- `image` / `button`：`asset_id`
- `label`：`text` / `color`（如 `#ffffff`）/ `alpha`（0-1）/ `font_size`（必须 < height）/ `font_family`（如 `sans-serif`）
- `progress`：`frame_asset_id` / `fill_asset_id` / `direction`（`horizontal` | `vertical`）/ `max` / `value`
- `joystick`：`bg_asset_id` / `thumb_asset_id`

## 五层结构（已固定）
骨架已存在于 `ui.json`，填充前必须先替换 `__GAME_WIDTH__` / `__GAME_HEIGHT__`。

- `layer_bg` 背景层：只放一张背景图。为配合后续视差滚动 / 镜头震动，背景图尺寸和设计尺寸一致（建议 `GAME_WIDTH x GAME_HEIGHT`）
- `layer_stage` 主舞台层：默认置空，禁止填放任何 UI 元素；运行时动态生成
- `layer_hud` 状态信息层：展示 MVP.md 中定义的 2~4 个关键状态（分数 / 时间 / 生命值等）；数值用 `label`，可搭配 `image`；条形数值统一用 `progress`
- `layer_controls` 操作控件层：操作按钮、虚拟摇杆，透明触摸区域；连续方向输入统一用 `joystick`；遵循 MVP.md 中的输入范式
- `layer_overlay` 弹窗层：至少包含两个容器
  - `start_overlay`：游戏标题、简要玩法介绍、开始按钮
  - `result_overlay`：胜负信息、结算信息、重开按钮
  - 其他与游戏相关的弹窗也放该层，运行时按需显示

## 首帧可见性规范
- 未声明 `hide` 时默认 `false`
- `start_overlay` 首帧必须可见
- `result_overlay` 首帧必须隐藏
- 其他非开始态弹窗首帧原则上 `hide: true`
- 常驻 HUD 与 Controls 默认首帧可见，除非 MVP.md 明确要求延迟显示

## 按钮与文本约束
- 按钮：最小 ≥ `96 x 48`；主按钮 ≥ `160 x 60`；按钮文字必须用子 `label`；同屏多按钮不要贴太近
- 文本：HUD 常驻字号 20~40；主按钮字号 24~32；结算标题 32~50；文本节点宽度应容纳默认文案，不明显溢出；不放大段说明文字

## 输出检查清单
1. 五层结构都存在
2. `layer_bg` 存在 `bg_main`
3. `layer_overlay` 至少包含 `start_overlay` 与 `result_overlay`
4. `start_overlay` 首帧可见，`result_overlay` 首帧隐藏
5. 所有 `label` 的 `font_size < height`
6. 节点换算到屏幕后最终可视区域不越界
7. HUD 状态信息未被 `layer_controls` 控件遮挡
8. HUD 满足安全区，主按钮满足底部留白
9. 所有 UI 节点都放在正确层级
10. 需要进度条时使用 `progress`，需要摇杆时使用 `joystick`

## 执行要求
- 仅基于 `MVP.md` 填充 MVP 首版需要的 UI
- 不扩展复杂菜单 / 商城 / 背包 / 多页签界面
- 保证结构清晰
- 主舞台视觉、玩法对象和动态反馈交给代码阶段实现；不要为了“设计完整”而在 `ui.json` 里堆节点
