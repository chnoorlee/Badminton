---
name: sar-2d-game-develop-light
description: Sar 引擎 2D 小游戏开发轻量参考与避坑指引，涵盖场景初始化、输入事件、渲染与 UI 组件、角色多动作序列帧、物理2D、音频系统与常见陷阱。使用场景：需要快速查询 Sar 引擎 2D 的常用实现，或排查输入、渲染、UI、序列帧动画、音频和物理问题时
---

# Sar 2D 引擎开发

## 1. 执行原则、说明与高频约束

### 1.1 说明
> 本文档是 Sar 引擎 2D 开发的 API 参考与避坑指引，聚焦引擎能力的**规则、约束和高级用法**。

路径基准：本文中的 `references/...` 均相对于当前 `sar-2d-game-develop-light` skill 目录，不是插件的 `skills/` 根目录。

### 1.2 执行原则
0. SAR 不是开源引擎，不能默认用公共经验或盲目猜 API；本 skill、`references/` 和模板源码是优先级最高的知识来源
1. 先看本文件正文，再决定是否进入 `references/`
2. `references/` 用于纠错、深入阅读、物理支持、API 排查

### 1.3 高频约束
- 输入事件统一用 `SystemEventType` / `ButtonEvent.Click`
- 屏幕坐标转 UI 坐标统一用 `UICanvas.screenToUICoordinate`
- 2D 可交互/可渲染节点默认要有 `UITransform`
- 只要使用 `SpriteRenderer`，就必须显式设置 `sizeMode = SizeMode.Custom`，否则不要假设 `UITransform` 宽高会按预期生效
- 主舞台对象挂 `LayerList.Default`；HUD对象 挂 `LayerList.UI2D`
- `Transform.rotation` / `Transform.rotationEuler` 角度制；`Texture2D.rotation` 弧度制；自己调用 `Math.sin/cos/tan` 时必须先把角度转弧度
- Entity 显隐使用 `entity.enable()` / `entity.disable()`；不要写 `entity.enable(false)`
- `import { InputSystem, TouchEventMessage } from '@sar-creator/engine/addon-input';` 需正确 import
- UI 组件很多依赖对应系统驱动，少注册系统时组件能创建但不会更新布局/文字/交互
- `SortingLayerSystem` 按游戏类型启用：纯平面的 2D 游戏不需要开启；只有 2D 场景中需要基于 Y 轴进行前后遮挡排序时（如 top-down、斜俯视、横版卷轴等游戏类型），才注册 `SortingLayerSystem` 并配置 Sorting Layer。
- 大部分对象的color属性是**只读的**，编码是可以直接通过`color.copy(new Color(...))`来修改，或者`color.set(...)`来修改，但是不要对color进行赋值，否则会导致报错。

## 2. 坐标体系、场景层级与初始化

### 2.1 坐标与尺寸约定
- SAR 2D 坐标语义是 `+X` 向右，`+Y` 向上，原点在父容器中心。
- `transform.position` 表示节点局部位置，所有节点 `x | y` 为相对父容器中心的局部坐标，不可当作屏幕左上角绝对坐标。
- UI 的尺寸数值不是实际屏幕像素，而是引擎中设定的虚拟设计像素值，也就是 `engine.designSize`。
- 如果外部数据来自屏幕坐标或 DOM 坐标，进入 SAR UI 前要先转换。
- 屏幕空间 y 轴向下，世界空间 y 轴向上。

运行时获取 `designSize`：
```typescript
const designSize = this.world.engine.designSize;
console.log(designSize.x, designSize.y);
```

屏幕坐标转 UI 坐标：统一用引擎提供的 `UICanvas.screenToUICoordinate(world, screenPos, outUiPos)`，不要自己实现坐标换算。屏幕坐标从 touch 里用 `touch.getScreenPos(outVec2, engine.pixelRatio)` 取，转出的 `uiPos` 可直接用于 `UICanvas` 子节点的 `transform.position`：
```typescript
import { InputSystem, TouchEventMessage } from '@sar-creator/engine/addon-input';
import { SystemEventType, UICanvas, Vector2 } from '@sar-creator/engine/core';

private _screenPos = new Vector2();
private _uiPos = new Vector2();

private _screenToUIPosition(screenPos: Vector2): Vector2 {
  UICanvas.screenToUICoordinate(this.world, screenPos, this._uiPos);
  return this._uiPos;
}

this.world.addSystem(InputSystem);
this.world.getSystem(InputSystem)?.touchInput?.on(SystemEventType.TouchMove, (event?: TouchEventMessage) => {
  const touches = event?.getChangedTouches();
  if (!touches?.length) return;
  for (const touch of touches) {
    touch.getScreenPos(this._screenPos, this.world.engine.pixelRatio);
    const uiPos = this._screenToUIPosition(this._screenPos);
    // uiPos 可直接用于 UICanvas 子节点的 transform.position。
  }
});
```
- 不要重复实现坐标转换逻辑；统一复用 `UICanvas.screenToUICoordinate`
- `Vector2` 建议复用缓存实例（如 `_screenPos` / `_uiPos`），避免每帧新建对象

### 2.2 场景层级
2D 场景分成两个层级，用不同的 `layerMask` 区分：

| 层级 | LayerList | 特征 |
|---|---|---|
| 主舞台 | `LayerList.Default` | 承载游戏内的动态元素（角色、道具、特效等），节点位置随玩法逻辑动态变化 |
| HUD | `LayerList.UI2D` | 承载界面层（控件、分数、面板等），节点相对位置和相机固定，不随主舞台镜头移动 |

- 主舞台内容挂 `LayerList.Default`；HUD对象走 `LayerList.UI2D`
- 主舞台和 HUD 的尺寸都以游戏的设计尺寸为准

### 2.3 场景初始化
初始化的基本步骤：创建默认 Scene，注册需要的系统，再为主舞台和 HUD 分别创建 `UICanvas` 根节点与正交相机。关键规则：
- 2D 相机使用 `CameraKind.Orthographic`
- 节点没加到 Scene / Root 上，看不见
- `addChild()` 决定场景树；`entity.layerMask` 决定渲染层；`camera.visibility` 决定可见层；`camera.priority` 决定渲染顺序
- 多相机/多 layer 场景中，`entity.layerMask`、`camera.visibility`、`camera.priority` 和 `camera.clearMode` 必须一起检查；仅创建相机或节点不代表它会被期望的相机渲染


节点显隐示例：
```typescript
if (visible) entity.enable();
else entity.disable();
```

角度与三角函数：
```typescript
const angleDeg = 30;
entity.transform.rotation.setFromEulerAngle(0, 0, angleDeg); // 角度
const angleRad = angleDeg * Math.PI / 180;
const dx = Math.cos(angleRad) * distance;                    // 弧度
```

2D节点通常挂在 `UICanvas` 下。`UICanvas` 是根节点，配合正交相机构成一个可渲染层。主舞台和 HUD 分别挂在各自的 `UICanvas` 下，并拥有各自的相机：
- 主舞台相机 `visibility` 只看 `LayerList.Default`，HUD 相机 `visibility` 只看 `LayerList.UI2D`。
- 用 `priority` 控制叠放顺序：HUD 相机的 `priority` 更大，后渲染、显示在主舞台之上。
- 主舞台内容挂到主舞台 `UICanvas` 下并设 `layerMask = LayerList.Default`；HUD 内容挂到 HUD `UICanvas` 下并设 `layerMask = LayerList.UI2D`。

### 2.4 系统注册
很多 UI 组件需要系统驱动。少了系统，组件可能能创建，但不会更新布局、文字或交互。只注册当前页面真正用到的系统即可。
| 使用内容 | 需要系统 |
|---|---|
| `Widget` / `Layout` | `WidgetLayoutSystem` |
| `LabelRenderer` | `LabelSystem` |
| `Button` / `Toggle` / `Slider` / `ScrollView` / `VirtualJoystick` | `InputSystem` |
| `Button` | `ButtonSystem` |
| `Toggle` | `ToggleSystem` |
| `ScrollView` / `PageView` | `ScrollViewSystem` |
| `RichText` | `RichTextSystem` |

## 3. 输入事件范式

### 3.1 统一输入规范
- 对象级触摸统一：`SystemEventType.TouchStart` / `TouchMove` / `TouchEnd` / `TouchCancel`
- 按钮点击统一：`ButtonEvent.Click`
- 禁止 `touchstart` 等原生字符串事件
- 移动端游戏不要把键盘事件作为核心交互

### 3.2 屏幕坐标必须先转 UI 坐标
> 转换方式（`UICanvas.screenToUICoordinate` + `touch.getScreenPos`）的完整范式见 2.1。

规则：
- 屏幕空间 y 轴向下，UI/世界空间 y 轴向上，进入 UI 前必须转换
- 屏幕坐标统一用 `touch.getScreenPos(outVec2, engine.pixelRatio)` 取，不要直接用 `getPosX()` / `getPosY()` 做舞台判定
- 不要重复实现坐标转换逻辑；统一复用 `UICanvas.screenToUICoordinate`
- 转换方法统一视为：`UICanvas.screenToUICoordinate(world, screenPos, outUiPos)`
- 主舞台和HUD的尺寸以游戏的设计尺寸为准

### 3.3 全局屏幕移动输入（范式一）

不依赖任何节点，直接监听全屏移动事件，适合整块触摸区域、摇杆、拖动等。移动端走 `touchInput` 的 `TouchMove`，PC 走 `mouseInput` 的 `MouseMove`，两者各自取屏幕坐标后统一转 UI 坐标：
```typescript
import { InputSystem, TouchEventMessage } from '@sar-creator/engine/addon-input';
import { SarPlatform, SystemEventType, UICanvas, Vector2 } from '@sar-creator/engine/core';
const screenPos = new Vector2();
const uiPos = new Vector2();

const handleTouchMove = (event?: TouchEventMessage) => {
  const touches = event?.getChangedTouches();
  if (!touches?.length) return;
  for (const touch of touches) {
    touch.getScreenPos(screenPos, this.world.engine.pixelRatio);
    UICanvas.screenToUICoordinate(this.world, screenPos, uiPos);
    // uiPos 可直接用于 UICanvas 子节点的 transform.position。
  }
};
const handleMouseMove = (event: MouseEvent) => {
  const local = SarPlatform.getPlatform().transformEventPositionToCanvasLocal(this.world.engine.canvas, event);
  screenPos.set(local.x * this.world.engine.pixelRatio, local.y * this.world.engine.pixelRatio);
  UICanvas.screenToUICoordinate(this.world, screenPos, uiPos);
};

this.world.addSystem(InputSystem);
const inputSystem = this.world.getSystem(InputSystem);
inputSystem?.touchInput?.on(SystemEventType.TouchMove, handleTouchMove);
inputSystem?.mouseInput?.on(SystemEventType.MouseMove, handleMouseMove);
```
注意：
- 移动端走 `touchInput.TouchMove`，PC 走 `mouseInput.MouseMove`；PC 的鼠标事件坐标要先用 `SarPlatform.transformEventPositionToCanvasLocal` 转到画布本地坐标再乘 `pixelRatio`
- 屏幕坐标必须经 `UICanvas.screenToUICoordinate` 转 UI 坐标再用
- Button 等控件点击统一走 `ButtonEvent.Click`
- 取消监听需保留回调引用（如上面的 `handleTouchMove` / `handleMouseMove`），匿名函数无法 `off`

### 3.4 对象级输入（范式二）
点击示例：
```typescript
import { SizeMode, SystemEventType, UITransform, SpriteRenderer } from '@sar-creator/engine/core';
const target = world.createEntity(UITransform, SpriteRenderer);
const uiTransform = target.getComponent(UITransform)!;
uiTransform.width = 100;
uiTransform.height = 100;
target.getComponent(SpriteRenderer)!.sizeMode = SizeMode.Custom;
target.on(SystemEventType.TouchStart, () => { /* 点击对象 */ });
```
拖拽示例：
```typescript
import { TouchEventMessage } from '@sar-creator/engine/addon-input';
import { SystemEventType, UICanvas, Vector2 } from '@sar-creator/engine/core';
// 复用统一的 UICanvas.screenToUICoordinate（见 2.1）。
const screenPos = new Vector2();
const uiPos = new Vector2();
let isDragging = false;
let dragOffsetX = 0, dragOffsetY = 0;
target.on(SystemEventType.TouchStart, (event?: TouchEventMessage) => {
  isDragging = true;
  const touch = event?.touch;
  if (touch) {
    const pos = target.transform.position;
    touch.getScreenPos(screenPos, this.world.engine.pixelRatio);
    UICanvas.screenToUICoordinate(this.world, screenPos, uiPos);
    dragOffsetX = pos.x - uiPos.x;
    dragOffsetY = pos.y - uiPos.y;
  }
});
target.on(SystemEventType.TouchMove, (event?: TouchEventMessage) => {
  if (!isDragging) return;
  const touch = event?.touch;
  if (touch) {
    touch.getScreenPos(screenPos, this.world.engine.pixelRatio);
    UICanvas.screenToUICoordinate(this.world, screenPos, uiPos);
    target.transform.position.set(uiPos.x + dragOffsetX, uiPos.y + dragOffsetY, 0);
  }
});
target.on(SystemEventType.TouchEnd, () => { isDragging = false; });
```
前提：节点必须有 `UITransform` 且宽高已设置、已注册 `InputSystem`

### 3.5 两种范式关系
- 范式一（全局 touch + mouse）适合整块触摸区域、摇杆、全屏拖动等不绑定具体节点的交互，移动端走 touch、PC 走 mouse
- 范式二适合单个实体的点击或拖拽
- 可同时使用，但注意事件冲突：全局监听与对象级监听可能同时收到同一次输入，按需在回调里做命中判断或加状态位区分

### 3.6 多点触控与触点数据
- 开启：注册 `InputSystem` 时 `enableMultipleTouch: true`
- `TouchEnd` / `TouchCancel` 的 `touch` 数据不稳定，关键位置在 `TouchMove` 中缓存
- 常用：`event.touch`（当前触点）、`event.getChangedTouches()`、`event.getAllTouches()`、`touch.getID()`、`touch.getDelta(out)`
```typescript
world.addSystem(InputSystem, { enableMouse: true, enableKeyboard: false, enableTouch: true, enableMultipleTouch: true });
entity.on(SystemEventType.TouchStart, (event?: TouchEventMessage) => {
  const touches = event?.getAllTouches() || [];
});
```

### 3.7 输入问题排查
1. 输入系统是否已注册（触摸/多点是否开启）
2. 事件类型是否正确（只用 `SystemEventType.TouchXXX` / `ButtonEvent.Click`）
3. 命中区域是否存在（`UITransform` 宽高是否已设置）
4. 是否存在遮挡（UI 节点抢事件、上层控件先消费）
5. 多点触控是否通过 `getAllTouches()` / `getChangedTouches()` / `touch.getID()` 正确区分

## 4. 基础 2D 渲染能力

> 以下先介绍 SAR UI 体系，再列渲染基础规则与常用组件的创建方式。纹理加载缓存建议统一封装一个资源管理器，运行时素材都通过它加载，避免在多处临时构造纹理。

### 4.1 UI 体系总览
SAR UI 对标 Cocos UI。编写 UI 时可复用 Cocos 的布局知识与使用经验，但具体 API 和参数有差异，实际编写时以本文档为准。

SAR UI 不是 DOM UI，也不是 React 组件库，而是一套 ECS 组件式 UI：
- 节点是 `Entity`。
- UI 尺寸和锚点由 `UITransform` 提供。
- 视觉由 `SpriteRenderer`、`LabelRenderer`、`RichText` 等组件提供。
- 交互由 `InputSystem` 派发事件，控件组件响应事件。
- 布局由 `WidgetLayoutSystem`、`ScrollViewSystem` 等系统驱动。

核心分两层：
| 包 | 主要内容 |
|---|---|
| `@sar-creator/engine/core` | `UICanvas`、`UITransform`、`Widget`、`Layout`、`SpriteRenderer`、`LabelRenderer` |
| `@sar-creator/engine/addon-ui` | `Button`、`Toggle`、`ToggleContainer`、`Slider`、`ProgressBar`、`RichText`、`ScrollView`、`PageView`、`ScrollBar`、`PageViewIndicator`、`BlockInputEvents`、`VirtualJoystick` |

关键规则：
- `SpriteRenderer` 没有 `spriteFrame` 就不可见
- 使用 `SpriteRenderer` 时必须显式设置 `sizeMode = SizeMode.Custom`，只有在 `sizeMode = SizeMode.Custom` 时，`UITransform` 尺寸才是可靠的渲染尺寸基准
- `addChild()` 决定场景树；`removeFromParent()` 只解除层级不销毁
- 容器节点适合分组管理子节点，本身不直接渲染
- 旋转单位：`transform.rotation.setFromEulerAngle()` 角度制；`Texture2D.rotation` 弧度制
- Button 过渡：`Transition.COLOR` / `SPRITE` / `SCALE`；取消监听必须保留回调引用，只在有明确状态视觉资产或美术要求时使用
- Tween 动效规范见 `references/tween-motion.md`，适合 fade、pop、pulse、move、shake、float text 等一次性反馈

### 4.2 UITransform 与空节点
`UITransform` 提供节点的尺寸（`width` / `height`）和锚点（`anchorPoint`），是 2D 可渲染、可交互、可参与布局节点的基础组件。`anchorPoint` 以 `(0, 0)` 表示左下角、`(1, 1)` 表示右上角、`(0.5, 0.5)` 表示中心，决定 `position` 相对节点自身的对齐点。

只挂 `UITransform` 的节点是一个“空节点”：它有尺寸和命中区域，但没有任何视觉，常用于分组、做容器或纯触摸区域。
```typescript
import { UITransform } from '@sar-creator/engine/core';

const node = this.world.createEntity('Container', UITransform);
const ui = node.getComponent(UITransform)!;
ui.width = 320;
ui.height = 200;

uiCanvas.addChild(node);
```

### 4.3 SpriteRenderer、SpriteFrame 与 Texture2D
显示图片涉及三层，关系是 `Texture2D`（像素数据）→ `SpriteFrame`（切片信息）→ `SpriteRenderer`（渲染组件）：

- `SpriteRenderer` 没有 `spriteFrame` 就不可见。
- 使用 `SpriteRenderer` 必须显式设置 `sizeMode = SizeMode.Custom`，此时 `UITransform.width/height` 才是可靠的渲染尺寸基准。
- `SizeMode.Custom` 不代表可以任意改图像比例。角色、NPC、敌人、道具、图标等普通单图必须保持资源原始宽高比：从 `asset-list.size` 或纹理原始尺寸推导 `UITransform.width/height`，或使用统一 scale；不要把人物立绘硬塞进一个固定宽高框。
- `SpriteFrame` 可由已加载纹理构造：`new SpriteFrame(texture)`；也可来自图集中的子图。
- 普通 `SpriteRenderer` 没有 `spriteFrame` 就不可见；挂载 `Button` 后需要按 4.5 节处理其自动设置的白色占位 Sprite。

```typescript
import { SizeMode, SpriteFrame, SpriteRenderer, Texture2D, UITransform } from '@sar-creator/engine/core';

const node = this.world.createEntity('Sprite', UITransform, SpriteRenderer);
const image = (await this.world.engine.assetManager.loadImage(url)) as unknown as HTMLImageElement;
const texture = new Texture2D(image);

const sprite = node.getComponent(SpriteRenderer)!;
sprite.spriteFrame = new SpriteFrame(texture);
sprite.sizeMode = SizeMode.Custom;

const ui = node.getComponent(UITransform)!;
const sourceWidth = 360;
const sourceHeight = 680;
const targetHeight = 560;
ui.width = Math.round((targetHeight * sourceWidth) / sourceHeight);
ui.height = targetHeight;

uiCanvas.addChild(node);
```

#### Texture2D
构造函数是 `new Texture2D(data, options?)`。`data` 可以是 `HTMLImageElement`、`ImageData`、`ArrayBuffer` 或 `ImageResource`；普通 UI 图片最常见的是 `HTMLImageElement`。传 `ImageData` / `ArrayBuffer` 这类无法稳定推导尺寸的数据时，必须在 `options` 里给出宽高，例如 `new Texture2D(imageData, { width, height })`。

构造参数（`options`）：
| 参数 | 类型 | 含义 |
|---|---|---|
| `width` / `height` | `number` | 纹理宽高。数据无法推导尺寸时需要显式设置 |
| `originBottomLeft` | `boolean` | UV 原点是否按左下角处理，默认 `false`（按左上角）。lookup 贴图或 shader Y 轴倒置场景才需要 |
| `premulAlpha` | `boolean` | 上传时是否使用预乘 alpha，默认 `false` |
- 控制 UV 超出 `[0, 1]` 的重复方式：设置 `wrapU` / `wrapV`（`TextureWrapping.ClampToEdge` / `Repeat` / `MirroredRepeat`）。

#### SpriteFrame
常用参数：
| 参数 | 类型 | 含义 |
|---|---|---|
| `texture` | `Texture2D` | 精灵帧所在纹理 |
| `textureRect` | `Vector4` | 在整张纹理中的裁剪区域，按左上角定位 |
| `sourceSize` | `Vector2` | 原始图片尺寸 |
| `offset` | `Vector2` | 透明像素裁剪后，裁剪中心相对原始中心的偏移 |
| `border` | `Vector4` | 九宫格边框，按 `left, right, top, bottom` 使用 |
| `rotated` | `boolean` | 图集打包时是否顺时针旋转 90 度 |

手动修改 `textureRect`、`border`、`offset`、`sourceSize`、`rotated` 后，必须调用 `spriteFrame.calculateUV()` 让 UV 生效。

#### SpriteRenderer
常用参数：
| 参数 | 类型 | 含义 |
|---|---|---|
| `spriteFrame` | `SpriteFrame / undefined` | 当前显示的图片切片 |
| `spriteAtlas` | `SpriteAtlas / undefined` | 可选图集资源 |
| `drawingType` | `SpriteDrawingType` | 绘制模式：`Simple`、`Sliced`、`Tiled`、`Filled` |
| `sizeMode` | `SizeMode` | 尺寸模式：`Raw`、`Custom` |
| `color` | `Color` | 颜色和透明度 |
| `fillType` / `fillDirection` / `fillStart` / `fillEnd` | `SpriteFillType` / `SpriteFillDirection` / `number` / `number` | `Filled` 模式下的填充控制 |

绘制模式的取用：
- `Simple`：普通整图，默认模式。
- `Sliced`：九宫格拉伸，用于按钮、面板、对话框等可拉伸 UI（见下）。
- `Tiled`：平铺重复，用于地面、纹理底、重复背景。
- `Filled`：手写填充效果。

#### 九宫格
九宫格用于需要拉伸但四角不变形的图片：
```typescript
import { SizeMode, SpriteDrawingType, SpriteFrame, SpriteRenderer, Texture2D, UITransform } from '@sar-creator/engine/core';

const frame = new SpriteFrame(texture);
frame.border.set(12, 12, 12, 12); // left, right, top, bottom
frame.calculateUV();

const sprite = panelNode.getComponent(SpriteRenderer)!;
sprite.spriteFrame = frame;
sprite.drawingType = SpriteDrawingType.Sliced;
sprite.sizeMode = SizeMode.Custom;

const ui = panelNode.getComponent(UITransform)!;
ui.width = 480;
ui.height = 160;
```
`border` 的四个值决定不参与拉伸的边框厚度：四角固定，四边沿单方向拉伸，中间区域双向拉伸。这样面板放大缩小时圆角和描边不会变形。

### 4.4 LabelRenderer
`LabelRenderer` 用来显示普通文本。它不是 DOM 文本，也不是按钮自带文案；使用时需要一个带 `UITransform` 的实体作为文本框，`LabelRenderer` 会在这个文本框内排版。页面中使用 `LabelRenderer` 时需要注册 `LabelSystem`。

`LabelRenderer` 只用于普通纯文本。若文案包含 `\n` / `<br/>` 换行、`<color>` / `<size>` / `<outline>` 等富文本标签、同一段内多颜色/字号/描边、内嵌图片或点击片段，必须使用 addon-ui 的 `RichText` 组件并注册 `RichTextSystem`；不要用 `LabelRenderer` 承载富文本。

可见成品 UI 中的 label 默认要按用途配置视觉 profile。不要把关键标题、主按钮、HUD 数值、结算文案和飘字做成只设置 `text/fontSize/lineHeight/align/color` 的普通白字；至少要基于当前美术风格显式选择字体、字重、颜色、描边、阴影、字距、对齐和溢出策略。正文类长文本以可读性为主，避免过度装饰；标题、CTA、分数、计时、连击和反馈飘字则应使用更强的层次、描边和动效。

常用结构。系统字体默认使用 `new SystemFontResource('sans-serif')`，保持与模板一致。不要传带逗号和引号的 CSS font-family 回退链（例如 `"PingFang SC", "Microsoft YaHei", sans-serif`），当前 LabelRenderer 会把该字符串直接拼进 canvas font 描述，可能导致运行时文字贴图生成异常。
```typescript
import { Color, LabelAlign, LabelOverFlow, LabelRenderer, LabelSystem, LabelVerticalAlign, LabelWeight, SystemFontResource, UITransform } from '@sar-creator/engine/core';

this.world.addSystem(LabelSystem);

const labelEntity = this.world.createEntity('Title', UITransform, LabelRenderer);
const ui = labelEntity.getComponent(UITransform)!;
ui.width = 460;
ui.height = 96;

const label = labelEntity.getComponent(LabelRenderer)!;
label.text = 'Start!';
label.font = new SystemFontResource('sans-serif') as never;
label.fontSize = 56;
label.lineHeight = 96;
label.align = LabelAlign.Center;
label.verticalAlign = LabelVerticalAlign.Center;
label.overFlow = LabelOverFlow.Clamp; // 统一用 Clamp 截断，避免默认 None 溢出布局
label.weight = LabelWeight.Bold;
label.letterSpacing = 2;
label.color.copy(new Color(1, 0.86, 0.28, 1));
label.enableOutline = true;
label.outlineColor.copy(new Color(0.13, 0.05, 0.02, 0.95));
label.outlineWidth = 5;
label.enableShadow = true;
label.shadowColor.copy(new Color(0, 0, 0, 0.45));
label.shadowOffset.set(0, -5);
label.shadowBlur = 10;

uiCanvas.addChild(labelEntity);
```

常用参数：
| 参数 | 类型 | 含义 |
|---|---|---|
| `text` | `string` | 显示文本 |
| `fontSize` | `number` | 字号 |
| `lineHeight` | `number` | 行高。单行垂直居中时常设为文本框高度 |
| `align` | `LabelAlign` | 水平对齐：`Left`、`Center`、`Right` |
| `verticalAlign` | `LabelVerticalAlign` | 垂直对齐：`Top`、`Center`、`Bottom` |
| `overFlow` | `LabelOverFlow` | 溢出策略：`Clamp` 按 `UITransform` 尺寸截断（**统一使用**），`ResizeHeight` 保留宽度自动撑高，`None` 不裁剪易溢出布局（默认值，禁用） |
| `color` | `Color` | 文字颜色和透明度 |
| `weight` | `LabelWeight` | 字重：`Normal` 或 `Bold` |
| `font` | `TTFontResource / BMFontResource / SystemFontResource` | 自定义 TTF、BMFont 或系统字体；系统字体默认用 `new SystemFontResource('sans-serif')` |
| `enableOutline` / `outlineColor` / `outlineWidth` | `boolean` / `Color` / `number` | 描边 |
| `enableShadow` / `shadowColor` / `shadowBlur` / `shadowOffset` | `boolean` / `Color` / `number` / `Vector2` | 阴影 |
| `letterSpacing` | `number` | 字距，标题、分数、按钮可轻微拉开，正文通常保持 0 |
| `isUnderline` / `underlineHeight` / `isItalic` | `boolean` / `number` / `boolean` | 下划线粗细 / 斜体 |

用途 profile：
| 用途 | 推荐设置 |
|---|---|
| 游戏标题 / 结果标题 | 大字号，`LabelWeight.Bold`，`letterSpacing` 1-4，亮色或主题色，4-6px 深色描边，8-14 阴影模糊，居中；可配合 `MotionManager.popIn/pulse` |
| 主 CTA / 按钮文字 | `lineHeight = 按钮可见高度`，水平和垂直居中，`overFlow = Clamp`，2-4px 描边或短阴影；若按钮底图已烘焙文字则不得重复叠加 |
| HUD 分数 / 计时 / 资源数 | 优先 BMFont 或风格化 TTF，`LabelWeight.Bold`，右对齐或按图标旁安全区对齐，1-2 字距，2-4px 描边，数值变化时用 `pulse` / 颜色短变 |
| 正文 / 对话 / 说明 | `align = Left`、`verticalAlign = Top`，`lineHeight` 为字号的 1.2-1.45 倍，`Clamp` 或可控 `ResizeHeight`，只用轻描边或轻阴影保证可读 |
| 飘字 / 获得 / 受击反馈 | 中大字号，粗体，高饱和颜色，强描边和阴影，配合上浮、淡出、缩放或 shake，不要复用普通正文样式 |

可复用的表现型 label 配置示例：
```typescript
import { Color, LabelRenderer, LabelWeight, SystemFontResource } from '@sar-creator/engine/core';

function applyTitleLabelStyle(label: LabelRenderer): void {
  label.font = new SystemFontResource('sans-serif') as never;
  label.weight = LabelWeight.Bold;
  label.letterSpacing = 2;
  label.color.copy(new Color(1, 0.88, 0.36, 1));
  label.enableOutline = true;
  label.outlineColor.copy(new Color(0.12, 0.04, 0.02, 0.96));
  label.outlineWidth = 5;
  label.enableShadow = true;
  label.shadowColor.copy(new Color(0, 0, 0, 0.42));
  label.shadowOffset.set(0, -5);
  label.shadowBlur = 10;
}

function applyHudValueLabelStyle(label: LabelRenderer): void {
  label.weight = LabelWeight.Bold;
  label.letterSpacing = 1;
  label.color.copy(new Color(0.96, 1, 0.82, 1));
  label.enableOutline = true;
  label.outlineColor.copy(new Color(0.02, 0.08, 0.12, 0.9));
  label.outlineWidth = 3;
  label.enableShadow = true;
  label.shadowColor.copy(new Color(0, 0, 0, 0.35));
  label.shadowOffset.set(0, -2);
  label.shadowBlur = 5;
}
```

长文本左对齐：
```typescript
import { Color, LabelAlign, LabelOverFlow, LabelRenderer, LabelVerticalAlign, UITransform } from '@sar-creator/engine/core';

const labelEntity = this.world.createEntity('DialogText', UITransform, LabelRenderer);
labelEntity.transform.position.set(-200, -40, 0);

const ui = labelEntity.getComponent(UITransform)!;
ui.width = 320;
ui.height = 120;
ui.anchorPoint.set(0, 0.5);

const label = labelEntity.getComponent(LabelRenderer)!;
label.text = '居左长文本！加粗显示！～心情还不错呀！～心情还不错呀！～';
label.fontSize = 30;
label.lineHeight = 40;
label.overFlow = LabelOverFlow.ResizeHeight; // 需要按内容自动撑高时才用 ResizeHeight；其余场景统一 Clamp
label.align = LabelAlign.Left;
label.verticalAlign = LabelVerticalAlign.Top;
label.color.copy(new Color(0.96, 0.92, 0.82, 1));
label.enableShadow = true;
label.shadowColor.copy(new Color(0, 0, 0, 0.28));
label.shadowOffset.set(0, -1);
label.shadowBlur = 3;
```

按钮文字直接做成按钮节点的子节点即可：给子节点挂 `LabelRenderer`。正常情况下在 `Button` 下挂一个 `LabelRenderer` 
```typescript
import { Button } from '@sar-creator/engine/addon-ui';
import { Color, LabelAlign, LabelOverFlow, LabelRenderer, LabelVerticalAlign, LabelWeight, SpriteRenderer, UITransform } from '@sar-creator/engine/core';

const buttonNode = this.world.createEntity('Button', UITransform, SpriteRenderer, Button);
buttonNode.getComponent(UITransform)!.width = 240;
buttonNode.getComponent(UITransform)!.height = 64;
// 本例没有按钮底图，仅用 Button 承载点击区域；隐藏引擎自动设置的白色占位 Sprite。
buttonNode.getComponent(SpriteRenderer)!.color.a = 0;

const labelNode = this.world.createEntity('ButtonLabel', UITransform, LabelRenderer);
labelNode.getComponent(UITransform)!.width = 240;
labelNode.getComponent(UITransform)!.height = 64;

const label = labelNode.getComponent(LabelRenderer)!;
label.text = 'Start';
label.fontSize = 28;
label.lineHeight = 64;
label.align = LabelAlign.Center;
label.verticalAlign = LabelVerticalAlign.Center;
label.overFlow = LabelOverFlow.Clamp; // 按钮文本统一 Clamp，避免文案超长挤出按钮
label.weight = LabelWeight.Bold;
label.enableOutline = true;
label.outlineColor.copy(new Color(0.12, 0.04, 0.02, 0.92));
label.outlineWidth = 3;
label.enableShadow = true;
label.shadowColor.copy(new Color(0, 0, 0, 0.28));
label.shadowOffset.set(0, -2);
label.shadowBlur = 4;

buttonNode.addChild(labelNode);
```

常见用法还包括：
- 描边：`enableOutline = true`、`outlineColor`、`outlineWidth`。注意 `outlineColor` 是只读 getter 返回的 `Color` 对象，不能整体赋值；必须用 `.copy(...)` 修改：
```typescript
label.enableOutline = true;
label.outlineColor.copy(new Color(0.02, 0.08, 0.16, 0.92));
label.outlineWidth = 3;
```
- 阴影：`enableShadow = true`、`shadowColor`、`shadowBlur`、`shadowOffset`。
- 右对齐、下划线、斜体：`align = LabelAlign.Right`、`isUnderline`、`isItalic`。
- 自定义字体：加载 `TTFontResource` / `BMFontResource`，或使用 `SystemFontResource`。
- 动态更新：运行时修改 `text`、`color`、`textureAlpha`、`UITransform.width/height` 后，`LabelSystem` 会刷新显示。

注意：
- `UITransform.width/height` 决定文本排版区域，不是只决定点击区域。
- 只设置 `align = LabelAlign.Center` 只能水平居中；垂直居中还要设置 `verticalAlign = LabelVerticalAlign.Center`，单行按钮文字通常同时设置 `lineHeight = 按钮高度`。
- 多行正文建议显式设置 `fontSize`、`lineHeight`、`overFlow`，避免文字被默认尺寸截断。
- 结果面板、统计面板、提示面板等动态文案不得把带 `\n` 的多行字符串直接塞进普通 `LabelRenderer`；拆成多个单行 `LabelRenderer`，或改用 `RichText` 并注册 `RichTextSystem`。
- `overFlow` 统一使用 `LabelOverFlow.Clamp`，禁止保留默认 `None`（会溢出布局）；只有需要按内容自动撑高的段落文本才可显式改用 `LabelOverFlow.ResizeHeight`。

### 4.5 Button
`Button` 用来处理点击，支持颜色、图片、缩放过渡。`Button` 本身不负责文字显示：按钮视觉通常由自身或 `target` 上的 `SpriteRenderer` 提供，按钮文案通常用子节点上的 `LabelRenderer` 承载。

可见可点击按钮默认用缩放反馈：`Transition.SCALE`、`zoomScale = 0.96`、`duration = 0.08`。透明点击热区、disabled 控件、或已有明确 sprite/color 三态的控件可以例外并记录原因。
当前引擎创建 `Button` 时会为目标 `SpriteRenderer` 设置白色占位 Sprite，必须显式二选一：
- 可见 UI 按钮：把真实按钮资产对应的 `SpriteFrame` 赋给 `spriteRenderer.spriteFrame`，并设置 `spriteRenderer.color.a = 1`。
- 纯点击区域 / hitbox形态按钮：保留 `UITransform + SpriteRenderer + Button` 命中结构，必须显式绑定一个有效 `SpriteFrame`（如 `canvas_placeholder` / 2x2 透明或白底占位图）、设置 `spriteRenderer.sizeMode = SizeMode.Custom`，最后再设置 `spriteRenderer.color.a = 0`。不得省略 `spriteFrame`，否则透明全屏点击区可能没有稳定命中。
- 全屏玩法点击（如点击任意位置下落/跳跃/射击）除 UI `Button` 外，建议再注册 `InputSystem.touchInput` 的 `TouchStart` 兜底，并在 handler 内按 `gameState` 过滤。

常用参数：
| 参数 | 类型 | 含义 |
|---|---|---|
| `target` | `Entity` | 应用过渡效果的节点，默认是自身 |
| `interactable` | `boolean` | 是否可点击 |
| `transition` | `Transition` | `NONE`、`COLOR`、`SPRITE`、`SCALE` |
| `normalColor` / `pressedColor` / `hoverColor` / `disabledColor` | `Readonly<Color>` | 各状态颜色 |
| `normalSprite` / `pressedSprite` / `hoverSprite` / `disabledSprite` | `SpriteFrame / undefined` | 各状态图片，需要 `target` 上有 `SpriteRenderer` |
| `duration` | `number` | 过渡时间 |
| `zoomScale` | `Vector2` | 缩放过渡比例 |

监听点击：
```typescript
import { Button, ButtonEvent, Transition } from '@sar-creator/engine/addon-ui';
import { SpriteRenderer, UITransform } from '@sar-creator/engine/core';

const node = this.world.createEntity('Button', UITransform, SpriteRenderer, Button);
const button = node.getComponent(Button)!;
const spriteRenderer = node.getComponent(SpriteRenderer)!;
// 可见按钮：spriteRenderer.spriteFrame = buttonSpriteFrame; spriteRenderer.color.a = 1;
// 纯点击区域：仍需有效 SpriteFrame 作为命中目标，再隐藏占位 Sprite。
spriteRenderer.spriteFrame = this.resourceManager.getSpriteFrame('canvas_placeholder');
spriteRenderer.sizeMode = SizeMode.Custom;
spriteRenderer.color.a = 0;
button.transition = Transition.SCALE;
button.duration = 0.08;
button.zoomScale.set(0.96, 0.96);
node.on(ButtonEvent.Click, () => {
    console.log('clicked');
});
```

## 5. 布局系统

### 5.1 Widget
`Widget` 用来把节点对齐到父容器或 `UICanvas`，适合做固定边距、贴边、居中、铺满。设置 `left`、`right`、`top`、`bottom` 时会自动启用对应方向的对齐。`Widget` 需要 `WidgetLayoutSystem` 驱动。
单边对齐时，节点的 `UITransform.anchorPoint` 会影响节点自身相对对齐边的位置。比如左下角贴边通常用 `anchorPoint.set(0, 0)`，右上角贴边通常用 `anchorPoint.set(1, 1)`。

`Widget` 要谨慎使用：它不是只改节点位置的工具，而是会参与布局计算并回写节点的 `UITransform`。同时启用 `left + right` 时会改变节点宽度，同时启用 `top + bottom` 时会改变节点高度。因此不要把 `Widget` 随手挂到需要由业务代码、控件内部逻辑或资源原始尺寸稳定控制宽高的节点上；只有确实希望节点跟随父容器拉伸或贴边时再使用。

常用参数：
| 参数 | 类型 | 含义 |
|---|---|---|
| `left` / `right` / `top` / `bottom` | `number` | 到父容器四边的距离 |
| `isAlignLeft` / `isAlignRight` / `isAlignTop` / `isAlignBottom` | `boolean` | 是否启用四边对齐 |
| `alignMode` | `AlignMode` | 对齐更新时机，默认 `AlignMode.OnCanvasResize`，需要持续跟随父节点变化时用 `AlignMode.Always` |

常见用法：
```typescript
import { AlignMode, UITransform, Widget } from '@sar-creator/engine/core';

// 右上角固定：只启用 right + top
const w1 = node.addComponent(Widget);
w1.right = 24; w1.top = 24; w1.alignMode = AlignMode.OnCanvasResize;

// 铺满父容器：四边都设为 0（left+right 重算宽度，top+bottom 重算高度）
const w2 = node.addComponent(Widget);
w2.left = 0; w2.right = 0; w2.top = 0; w2.bottom = 0;

// 相对父容器等边距居中（内容区跟随父容器缩放，不是固定尺寸）
const w3 = node.addComponent(Widget);
w3.left = 80; w3.right = 80; w3.top = 40; w3.bottom = 40;

// 固定尺寸居中：先定宽高，再只启用一个水平 + 一个垂直方向对齐
const ui = node.getComponent(UITransform)!;
ui.width = 240; ui.height = 120; ui.anchorPoint.set(0, 0);
const pt = parent.getComponent(UITransform)!;
const w4 = node.addComponent(Widget);
w4.left = (pt.width - ui.width) / 2;
w4.bottom = (pt.height - ui.height) / 2;
```
同时启用 `left + right` 会重算宽度、同时启用 `top + bottom` 会重算高度，所以固定尺寸居中只能各选一个方向；父容器或自身尺寸变化后需重算偏移。

### 5.2 Layout
`Layout` 用来自动排列子节点，适合工具栏、列表、网格背包等结构。`Layout` 需要 `WidgetLayoutSystem` 驱动。它只排列启用状态且带 `UITransform` 的第一层子节点，并会根据内容更新父节点尺寸。
`Horizontal`、`Vertical`、`Grid` 会重新排列子节点并更新父节点尺寸；`Box` 只根据子节点包围盒更新父节点尺寸，不改变子节点位置。

常用参数：
| 参数 | 类型 | 含义 |
|---|---|---|
| `type` | `LayoutType` | `None`、`Horizontal`、`Vertical`、`Box`、`Grid`，默认 `None` |
| `direction` | `LayoutDirection` | `Origin` 或 `Reverse`，默认 `Origin` |
| `paddingStart` / `paddingEnd` | `number` | 起止内边距 |
| `space` | `number` | 水平/垂直布局的间距 |
| `alignCenter` | `boolean` | 子节点是否在交叉轴居中，默认 `true` |
| `startAxis` | `LayoutStartAxis` | Grid 先横向还是先纵向填充，默认 `Horizontal` |
| `constraint` / `constraintCount` | `LayoutConstraint` / `number` | Grid 行列约束，`constraintCount` 最小为 `1` |
| `cellSize` / `gridSpace` / `gridPadding` | `Vector2` / `Vector2` / `Vector4` | Grid 单元尺寸、间距、内边距 |

常见用法：
```typescript
import { Layout, LayoutConstraint, LayoutDirection, LayoutStartAxis, LayoutType, Vector2, Vector4 } from '@sar-creator/engine/core';

// 纵向列表
const list = listNode.getComponent(Layout)!;
list.type = LayoutType.Vertical;
list.paddingStart = 10; list.paddingEnd = 10; list.space = 10;

// 横向工具栏（交叉轴居中）
const bar = toolbarNode.getComponent(Layout)!;
bar.type = LayoutType.Horizontal;
bar.space = 12; bar.paddingStart = 16; bar.paddingEnd = 16; bar.alignCenter = true;

// Grid 背包：固定列数
const grid = gridNode.getComponent(Layout)!;
grid.type = LayoutType.Grid;
grid.constraint = LayoutConstraint.FixedColumnCount;
grid.constraintCount = 3;
grid.startAxis = LayoutStartAxis.Horizontal;
grid.direction = LayoutDirection.Reverse;
grid.cellSize = new Vector2(64, 64);       // 设为 0 时按子节点尺寸计算
grid.gridSpace = new Vector2(12, 12);
grid.gridPadding = new Vector4(10, 10, 10, 10); // left, right, top, bottom

// Box：只包住已有子节点，不改变子节点位置
boxNode.getComponent(Layout)!.type = LayoutType.Box;
```
`Horizontal` / `Vertical` / `Grid` 会重排子节点并更新父节点尺寸；`Box` 只让父节点尺寸跟随子节点包围盒。

## 6. 高级 UI 控件

`@sar-creator/engine/addon-ui` 提供一组高级控件，属于用到时再查的能力。各控件的完整参数表、结构约定与创建示例见 `references/ui-advanced.md`。

| 控件 | 一句话定位 |
|---|---|
| `Toggle` / `ToggleContainer` | 开关 / 复选 / 单选，`ToggleContainer` 管理一组第一层子 `Toggle` |
| `Slider` | 可拖拽调节数值，结构含 `Track` / `FillArea` / `Handle` |
| `ProgressBar` | 进度显示，支持线性与径向填充 |
| `RichText` | 富文本，支持换行、颜色 / 字号 / 图片 / 点击标签，需注册 `RichTextSystem` |
| `ScrollView` / `ScrollBar` | 单轴可滚动内容与配套滚动条 |
| `PageView` / `PageViewIndicator` | 分页滚动视图与页码指示点 |
| `BlockInputEvents` | 拦截并阻止触摸事件穿透 |
| `VirtualJoystick` | SAR 独有虚拟摇杆，输出方向与力度 |

- 这些控件多依赖对应系统驱动（见 2.4 系统注册）：`Toggle` / `Slider` / `ScrollView` / `PageView` / `VirtualJoystick` 需 `InputSystem`，`RichText` 需 `RichTextSystem`。当文案需要 `\n` / `<br/>` 换行、富文本标签、同段多样式、内嵌图片或点击片段时，必须选 `RichText`，不要退回 `LabelRenderer`。
- 具体参数、结构约定与完整代码示例见 `references/ui-advanced.md`。

## 7. 动画

### 7.1 单图集 SpriteAnimation
```typescript
import { loadAtlas } from '@sar-creator/engine/addon-resource-legacy';
import {
  AnimationSystem,
  AnimationWrapMode,
  SizeMode,
  SpriteAnimation,
  SpriteAtlas,
  SpriteRenderer,
  Texture2D,
  UITransform,
} from '@sar-creator/engine/core';

world.addSystem(AnimationSystem);

const image = (
  await world.engine.assetManager.loadImage(
    'https://mock.cdn.example/effect.png',
  )
) as unknown as HTMLImageElement;
const texture = new Texture2D(image);
const sheet = await loadAtlas(
  'https://mock.cdn.example/effect.plist',
);
const atlas = new SpriteAtlas(texture, sheet.keyframeValues);

const entity = world.createEntity(UITransform, SpriteAnimation);
parent.addChild(entity);

const animation = entity.getComponent(SpriteAnimation)!;
animation.spriteAtlas = atlas;
animation.frameRate = 12;
animation.wrapMode = AnimationWrapMode.Loop;

const renderer = entity.getComponent(SpriteRenderer)!;
renderer.sizeMode = SizeMode.Custom;
const uiTransform = entity.getComponent(UITransform)!;
uiTransform.width = 100;
uiTransform.height = 100;

animation.play();
```

规则：先注册 `AnimationSystem`；`SpriteAnimation` 会自动补充 `SpriteRenderer` 和底层 `Animation`；必须设置 `SizeMode.Custom` 和显示尺寸。

### 7.2 角色多动作序列帧

角色包含 `idle / walk / attack`、Loop/Once、完成回退或四方向动作时，使用同一实体上的 `SpriteRenderer + Animation` 管理多个具名 `AnimationClip`，不要使用 `SpriteAnimation`。

实现前必须读取 `references/sprite-animation.md`。

### 7.3 动态纹理（UV）
- 修改 `offset` / `size` / `center` / `rotation` 后必须调用 `texture.updateUvMatrix()`
- `Texture2D.rotation` 单位是弧度
- 常见 `wrap`：`Repeat` / `ClampToEdge` / `MirroredRepeat`
- Canvas 绘制出的像素用于渲染时，优先通过 `new Texture2D(imageData, width, height)` 创建 SAR `Texture2D`；不要把其他 texture 类型强转成 `Texture2D`
```typescript
import { Texture2D, TextureWrapping } from '@sar-creator/engine/core';
const image = (await world.engine.assetManager.loadImage(url)) as unknown as HTMLImageElement;
const texture = new Texture2D(image);
texture.wrapU = TextureWrapping.Repeat;
texture.wrapV = TextureWrapping.Repeat;
texture.offset.set(0.0, 0.0);
texture.size.set(2.0, 2.0);
texture.center.set(0.5, 0.5);
texture.rotation = Math.PI / 4;
texture.updateUvMatrix();
```

## 8. Y Sort Quickstart
Y Sort 用于根据物体脚底的 Y 坐标动态调整绘制顺序，实现角色与树木、建筑等场景物体之间的前后遮挡。

### 8.1 工作方式

`SortingLayer` 负责提供排序值，Y Sort 脚本负责计算排序值：

```text
Layer.order -> orderInLayer -> renderer.priority
```

- `sortingLayerId`：对象所属排序层的 ID。
- Layer 的 `order`：决定不同层之间的顺序，值越小越先绘制。
- `orderInLayer`：决定同一层内的顺序，值越小越先绘制。

SAR 2D 坐标为 `+Y` 向上。通常使用脚底 Y 坐标的相反数作为层内顺序：

```typescript
sortingLayer.orderInLayer = Math.round(-footY);
```

物体越靠近画面下方，`orderInLayer` 越大，绘制越晚，因此会遮挡上方物体。

### 8.2 初始化

`SortingLayerSystem` 不是所有 2D 游戏的默认必选系统。纯平面的 2D 游戏（例如固定 UI 化棋盘、消除、卡牌、无前后遮挡的平台平面布局）不需要开启；只有需要基于 Y 轴进行遮挡排序的 2D 场景（如 top-down、斜俯视、横版卷轴等游戏类型）才启用。

启用排序系统并配置场景层：

```typescript
import { Camera, CameraUIRenderMode, SortingLayerSystem } from '@sar-creator/engine/core';
this.world.addSystem(SortingLayerSystem);
this.engine.sortingLayerManager.setLayers([
  { id: 0, name: 'Background', order: 0 },
  { id: 1, name: 'World', order: 10 },
  { id: 2, name: 'Foreground', order: 20 },
  { id: 3, name: 'UI', order: 30 },
]);
camera.getComponent(Camera)!.uiRenderMode = CameraUIRenderMode.SceneMode;
```

`id` 只是层标识，真正决定层优先级的是 `order`。

### 8.3 设置静态物体

静态物体只需在创建时计算一次：

```typescript
const sortingLayer = tree.addComponent(SortingLayer);
sortingLayer.sortingLayerId = 1;
sortingLayer.orderInLayer = Math.round(-treeFootY);
```

### 8.4 设置移动物体

移动物体挂 `YSortScript`，由创建方在外部先添加并配置好 `SortingLayer`，再通过 `addScript` 将其显式注入脚本；脚本仅负责在位置变化时更新 `orderInLayer`：

```typescript
import { Script, SortingLayer } from '@sar-creator/engine/core';

export class YSortScript extends Script {
  /** 与可渲染实体绑定的排序组件，由创建方显式传入。 */
  public sortingLayer!: SortingLayer;

  /** 实体原点到脚底的局部 Y 偏移。 */
  public footOffsetY = 0;

  private lastFootY = Number.NaN;

  public onUpdate(): void {
    const footY = this.entity.transform.position.y + this.footOffsetY;
    if (footY === this.lastFootY) {
      return;
    }
    this.lastFootY = footY;
    this.sortingLayer.orderInLayer = Math.round(-footY);
  }
}
```

使用方式：

```typescript
const sortingLayer = player.addComponent(SortingLayer);
sortingLayer.sortingLayerId = 1;
player.addScript(YSortScript, { sortingLayer, footOffsetY: -48 });
```

### 8.5 注意事项

- 使用脚底位置排序，不要默认使用图片中心；通过 `footOffsetY` 修正锚点差异。
- `SortingLayer` 由外部添加并设置 `sortingLayerId`，然后通过 `addScript` 的第二个参数注入 `YSortScript`，脚本内部不再自己 `getComponent` / `addComponent`。
- 参与同一组 Y Sort 的对象应使用同一个 `sortingLayerId`。
- 示例直接读取局部 Y，因此对象应位于同一父坐标系；父节点不同或带变换时，应先换算到统一坐标系。
- `orderInLayer` 的有效范围是 `[-2047, 2047]`，大场景应按统一比例映射后再取整。
- 静态物体无需逐帧更新；移动物体也只在位置变化时更新。

## 9. Audio Quickstart

### 9.1 播放方案
- 统一使用 mp3，走引擎 `AudioSystem + AudioSource + AudioClip`
- 每个音频对应一个独立 entity，通过 `parent.createChild(AudioSource)` 挂在主舞台相机（`mainStageCamera`）下
- 音频元素统一用 `Environment.createAudio()` 创建，不要 `new Audio()` 或直接操作 `HTMLAudioElement`

### 9.2 加载与播放
- 设置 `AudioSource.clip` 后音频**异步加载**，创建 `AudioClip` 不等于可播放
- 默认使用 `playOnLoad = true`：引擎会在 `AudioStatus.Ready` 后自动 `play()`
- 若需要在加载完成后追加副作用（如非循环音效的自动销毁），监听 `AudioSourceEvent.StatusChanged` 观察 `Ready`；监听前先检查 `audioSource.status`，触发一次后 `off`
- Web 上未获得用户手势时 `playOnLoad` 可能不响，需在首次点击 / 触摸回调内再显式 `play()` 作为兜底

### 9.3 生命周期
- 非循环音频播放完后要及时清理对应 entity；模板 `AudioTrack` 根据 mp3 `duration` 自动销毁
- 循环 BGM 不做自动销毁，重开或切场景时显式 `stop()` + 销毁 entity，并 `off` 掉状态回调
- `AudioListener` 全场景只需一个，挂在相机上

## 10. 深入阅读
- **高级 UI 控件详解**：`references/ui-advanced.md`
- **系统字体、TTF 与 BMFont**：`references/font.md`
- **音频 / mp3 播放**：`references/audio.md`
- **角色多动作序列帧**：`references/sprite-animation.md`
- **视频播放**：`references/video.md`
- **2D 物理**：`references/physics2d.md`
- **常见报错与避坑**：`references/common-pitfalls.md`
- **引擎 API 签名**：`references/engine-api.md`
