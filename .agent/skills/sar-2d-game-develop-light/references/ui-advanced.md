# 高级 UI 控件
SAR 引擎 addon-ui 提供的高级控件详细 API 与创建示例。基础渲染（SpriteRenderer、LabelRenderer、Button）和布局（Widget、Layout）见 `SKILL.md` 正文；本文件覆盖用到才查的复杂控件。

## Toggle 和 ToggleContainer
`Toggle` 是可开关控件，常用于设置项、复选框、单选项。`ToggleContainer` 用来管理一组第一层子 `Toggle`，对标 Cocos 的 `ToggleContainer`，也可能被叫作 `ToggleGroup`。
常见结构是选项节点挂 `UITransform + SpriteRenderer + Toggle`，其下放一个带 `SpriteRenderer` 的 `Checkmark` 子节点。单选组时，在父节点挂 `ToggleContainer`，再把多个 `Toggle` 作为第一层子节点。

`Toggle` 常用参数：
| 参数 | 类型 | 含义 |
|---|---|---|
| `target` | `Entity` | 应用过渡效果的节点，默认是自身 |
| `isOn` | `boolean` | 当前是否选中 |
| `checkmark` | `Entity / undefined` | 选中时显示的节点，建议是当前 Toggle 下带 `SpriteRenderer` 的子节点 |
| `interactable` | `boolean` | 是否可交互 |
| `transition` | `Transition` | `NONE`、`COLOR`、`SPRITE`、`SCALE` |
| `normalColor` / `pressedColor` / `hoverColor` / `disabledColor` | `Readonly<Color>` | 各状态颜色 |
| `normalSprite` / `pressedSprite` / `hoverSprite` / `disabledSprite` | `SpriteFrame / undefined` | 各状态图片，需要 `target` 上有 `SpriteRenderer` |
| `duration` | `number` | 过渡时间 |
| `zoomScale` | `Vector2` | 缩放过渡比例 |

`ToggleContainer` 常用参数：
| 参数 | 类型 | 含义 |
|---|---|---|
| `allowSwitchOff` | `boolean` | 是否允许所有 Toggle 都不选中，默认 `false` |
| `toggles` | `readonly Toggle[]` | 当前管理的第一层子 Toggle |
| `serializedCheckEvents` | `SerializedEventDispatcher` | 序列化事件，对应 Cocos `checkEvents` |

三选一：
```typescript
import { Toggle, ToggleContainer, ToggleContainerEvent, ToggleContainerEventMessage, ToggleEvent, ToggleValueChangedEventMessage } from '@sar-creator/engine/addon-ui';
import { SpriteRenderer, UITransform } from '@sar-creator/engine/core';

const container = groupNode.addComponent(ToggleContainer);
container.allowSwitchOff = false;

for (let i = 0; i < 3; i++) {
    const optionNode = this.world.createEntity(`Option${i + 1}`, UITransform, SpriteRenderer, Toggle);
    // optionNode 的 SpriteRenderer 用于显示 normalSprite、pressedSprite 等状态图片。
    const checkmark = this.world.createEntity('Checkmark', UITransform, SpriteRenderer);
    // checkmark 的 SpriteRenderer 用于显示勾选图，spriteFrame 可来自资源加载或运行时创建。
    optionNode.addChild(checkmark);
    groupNode.addChild(optionNode);

    const toggle = optionNode.getComponent(Toggle)!;
    toggle.checkmark = checkmark;
    toggle.setIsOn(i === 0, false);
    optionNode.on(ToggleEvent.ValueChanged, event => {
        const message = event as ToggleValueChangedEventMessage;
        console.log(message.isOn);
    });
}

container.refreshToggles();

groupNode.on(ToggleContainerEvent.Check, event => {
    const message = event as ToggleContainerEventMessage;
    console.log(message.checkedToggle);
});
```

注意：
- `ToggleContainer` 默认只扫描第一层子节点。
- 动态增删子节点后，调用 `refreshToggles()`。
- 当 `allowSwitchOff = false` 时，容器会保证至少有一个 Toggle 选中。

## Slider
`Slider` 用来调节数值。常见结构是根节点挂 `UITransform + Slider`，子节点放 `Track`、`FillArea`、`Handle`。`Track` 只负责背景显示，不是 Slider 参数。

常用参数：
| 参数 | 类型 | 含义 |
|---|---|---|
| `handle` | `Entity / undefined` | 可拖拽的滑块节点，建议带 `UITransform + SpriteRenderer` |
| `fillArea` | `Entity / undefined` | 进度填充节点，建议带 `UITransform + SpriteRenderer` |
| `minValue` / `maxValue` | `number` | 数值范围 |
| `value` | `number` | 当前值 |
| `normalizedValue` | `number` | 0 到 1 的归一化值 |
| `step` | `number` | 步进，`0` 表示不启用 |
| `interactable` | `boolean` | 是否可交互 |
| `direction` | `SliderDirection` | 左到右、右到左、下到上、上到下 |
| `serializedValueChangedEvents` | `SerializedEventDispatcher` | 序列化事件 |

监听数值：
```typescript
import { Slider, SliderEvent, SliderValueChangedEventMessage } from '@sar-creator/engine/addon-ui';
import { SpriteDrawingType, SpriteFillType, SpriteRenderer, UITransform } from '@sar-creator/engine/core';

const node = this.world.createEntity('SliderRoot', UITransform, Slider);
const track = this.world.createEntity('Track', UITransform, SpriteRenderer);
// 配置 track 的 SpriteRenderer，用于显示滑动条背景。
const fillArea = this.world.createEntity('FillArea', UITransform, SpriteRenderer);
// 配置 fillArea 的 SpriteRenderer，用于显示进度填充。
const handle = this.world.createEntity('Handle', UITransform, SpriteRenderer);
// 配置 handle 的 SpriteRenderer，用于显示可拖拽滑块。
node.addChild(track);
node.addChild(fillArea);
node.addChild(handle);

const fillSprite = fillArea.getComponent(SpriteRenderer)!;
fillSprite.drawingType = SpriteDrawingType.Filled;
fillSprite.fillType = SpriteFillType.Horizontal;

const slider = node.getComponent(Slider)!;
slider.fillArea = fillArea;
slider.handle = handle;
slider.minValue = 0;
slider.maxValue = 100;
slider.step = 1;
slider.setValue(50, false);

node.on(SliderEvent.ValueChanged, event => {
    const message = event as SliderValueChangedEventMessage;
    console.log(message.value, message.normalizedValue);
});
```

## ProgressBar
`ProgressBar` 用来显示进度，支持线性方向，也支持径向方向。常见结构是根节点挂 `UITransform + ProgressBar`，子节点放 `Track` 和 `FillArea`。`Track` 只负责背景显示，不是 ProgressBar 参数。
`ProgressBar` 会接管 `fillArea` 上 `SpriteRenderer` 的 Filled 绘制参数：每次设置 `progress` 或 `fillDirection` 后，都会同步覆盖 `drawingType`、`fillType`、`fillDirection`、`fillStart`、`fillEnd`。因此外部不要依赖手动设置这些字段来控制进度；需要自定义外观时，优先改 `spriteFrame`、`color`、`sizeMode`。
由于进度显示基于 UV 裁剪，填充贴图不建议在填充方向上做复杂渐变或图案变化。比如水平进度条的 fill 贴图最好左右颜色一致，否则进度小于 `1` 时会看到渐变或图案被截断。

常用参数：
| 参数 | 类型 | 含义 |
|---|---|---|
| `fillArea` | `Entity / undefined` | 用来显示填充的节点，需要有 `SpriteRenderer` |
| `progress` | `number` | 进度，范围 `0` 到 `1`，超出时会被限制到范围内 |
| `fillDirection` | `ProgressBarFillDirection` | `LeftToRight`、`RightToLeft`、`BottomToTop`、`TopToBottom`、`RadialClockWise`、`RadialCounterClockWise` |

```typescript
import { ProgressBar, ProgressBarFillDirection } from '@sar-creator/engine/addon-ui';
import { SpriteRenderer, UITransform } from '@sar-creator/engine/core';

const node = this.world.createEntity('ProgressBar', UITransform, ProgressBar);
const track = this.world.createEntity('Track', UITransform, SpriteRenderer);
// 配置 track 的 SpriteRenderer，用于显示进度条背景。
const fillArea = this.world.createEntity('FillArea', UITransform, SpriteRenderer);
// 配置 fillArea 的 SpriteRenderer，用于显示进度填充。
node.addChild(track);
node.addChild(fillArea);

const progressBar = node.getComponent(ProgressBar)!;
progressBar.fillArea = fillArea;
progressBar.fillDirection = ProgressBarFillDirection.LeftToRight;
progressBar.progress = 0.5;
```

## RichText
`RichText` 用于富文本显示，支持换行、颜色、字号、图片和点击标签。使用 `RichText` 需要注册 `RichTextSystem`。RichText 会在自身节点下生成内部文字/图片子节点，业务侧通常只创建 `UITransform + RichText`。
只要文案包含 `\n` / `<br/>` 换行、富文本标签、同段多颜色/字号/描边、内嵌图片或点击片段，就必须使用 `RichText`；`LabelRenderer` 只用于普通纯文本，不支持富文本。
`horizontalAlign` / `verticalAlign` 会以当前节点的 `UITransform.width/height` 作为对齐区域；如果没有显式设置尺寸，富文本的上中下、左中右对齐效果会难以判断。

常用参数：
| 参数 | 类型 | 含义 |
|---|---|---|
| `string` | `string` | 富文本内容 |
| `horizontalAlign` / `verticalAlign` | `LabelAlign` / `LabelVerticalAlign` | 对齐方式 |
| `fontSize` | `number` | 字号 |
| `fontColor` | `Color` | 默认颜色 |
| `maxWidth` | `number` | 最大宽度，`0` 表示不限制 |
| `lineHeight` | `number` | 行高 |
| `font` | `TTFontResource / null` | 字体 |
| `imageAtlas` | `SpriteAtlas / null` | 图片图集，`<img src="..."/>` 的 `src` 需要能在图集中找到同名 SpriteFrame |

```typescript
import { RichText } from '@sar-creator/engine/addon-ui';
import { UITransform } from '@sar-creator/engine/core';

const node = this.world.createEntity('RichText', UITransform, RichText);
const richText = node.getComponent(RichText)!;
richText.string = '<outline color=#ffff00><u><color=#ff0000>Rich</color></></><color=#00ff00>Text</color>';
richText.fontSize = 32;
richText.lineHeight = 36;
richText.maxWidth = 400;
// 使用 <img src="icon.png"/> 时，需要先设置 richText.imageAtlas。
```

常用标签：`<color>`、`<size>`、`<outline>`、`<u>`、`<i>`、`<br/>`、`<img/>`、`<click>`。

`imageAtlas` 用法：
```typescript
import { loadAtlas } from '@sar-creator/engine/addon-resource-legacy';
import { SpriteAtlas, Texture2D } from '@sar-creator/engine/core';

const image = (await this.loadImage(imageUrl)) as HTMLImageElement;
const texture = new Texture2D(image);
const spriteSheet = await loadAtlas(plistUrl);
const spriteAtlas = new SpriteAtlas(texture, spriteSheet.keyframeValues);

richText.imageAtlas = spriteAtlas;
richText.string = `图标：<img src="bao2.png" offset=5,10 />`;
```
`<img>` 的 `src` 要和图集里的 SpriteFrame 名称一致，例如上面的 `bao2.png`。

## ScrollView 和 ScrollBar
`ScrollView` 用来显示可滚动内容，`ScrollBar` 通常作为它的配套滚动条。
常见结构是根节点挂 `UITransform + ScrollView`，`View` 子节点挂 `UITransform + SpriteRenderer`，`Content` 放在 `View` 下。`Content` 常配 `Layout` 自动撑开内容尺寸。`ScrollBar` 节点作为轨道，子节点 `Handle` 作为滑块。

`ScrollView` 常用参数：
| 参数 | 类型 | 含义 |
|---|---|---|
| `content` | `Entity / undefined` | 被滚动的内容节点，需要有 `UITransform` |
| `view` | `Entity / undefined` | 可视区域节点，需要有 `UITransform` |
| `direction` | `ScrollDirection` | `Horizontal` 或 `Vertical` |
| `inertia` | `boolean` | 是否有惯性 |
| `brake` | `number` | 惯性衰减 |
| `elastic` | `boolean` | 是否允许回弹 |
| `bounceDuration` | `number` | 回弹时间 |
| `cancelInnerEvents` | `boolean` | 滚动时是否取消子节点触摸事件 |
| `scrollBar` | `ScrollBar / undefined` | 关联的滚动条 |

`ScrollBar` 常用参数：
| 参数 | 类型 | 含义 |
|---|---|---|
| `handle` | `Entity / undefined` | 滚动条滑块节点，需要有 `UITransform` |
| `minHandleSize` | `number` | 滑块最小尺寸 |
| `enableAutoHide` | `boolean` | 是否自动隐藏 |
| `autoHideTime` | `number` | 空闲多久后隐藏 |

```typescript
import { ScrollBar, ScrollDirection, ScrollView } from '@sar-creator/engine/addon-ui';
import { Layout, LayoutType, SpriteRenderer, UITransform } from '@sar-creator/engine/core';

const node = this.world.createEntity('ScrollView', UITransform, SpriteRenderer, ScrollView);
const view = this.world.createEntity('View', UITransform, SpriteRenderer);
const content = this.world.createEntity('Content', UITransform, Layout);
const barNode = this.world.createEntity('ScrollBar', UITransform, SpriteRenderer, ScrollBar);
const handle = this.world.createEntity('Handle', UITransform, SpriteRenderer);
view.addChild(content);
barNode.addChild(handle);
node.addChild(view);
node.addChild(barNode);

const layout = content.getComponent(Layout)!;
layout.type = LayoutType.Vertical;
const scrollBar = barNode.getComponent(ScrollBar)!;
scrollBar.handle = handle;
scrollBar.enableAutoHide = true;

const scrollView = node.getComponent(ScrollView)!;
scrollView.content = content;
scrollView.view = view;
scrollView.direction = ScrollDirection.Vertical;
scrollView.inertia = true;
scrollView.elastic = true;
scrollView.scrollBar = scrollBar;
scrollView.scrollToBottom(0.3);
```

当前 `ScrollView` 是单轴模型：一次水平或垂直滚动，不是双轴同时滚动。
常用滚动方法：`scrollToTop()`、`scrollToBottom()`、`scrollToLeft()`、`scrollToRight()`。常用事件：`ScrollBegan`、`Scrolling`、`ScrollEnded`、`TouchUp`、`BounceTop/Bottom/Left/Right`。

## PageView 和 PageViewIndicator
`PageView` 是分页滚动视图，`PageViewIndicator` 用来显示页码点。
`PageView` 继承自 `ScrollView`，结构也类似：根节点挂 `UITransform + PageView`，`View` 子节点挂 `UITransform + SpriteRenderer`，`Content` 放页面节点。纯代码创建后，如果要立即绑定指示器，先调用 `pageView.initPages()`。

`PageView` 常用参数：
| 参数 | 类型 | 含义 |
|---|---|---|
| `content` / `view` / `direction` / `scrollBar` | `Entity / undefined` / `Entity / undefined` / `ScrollDirection` / `ScrollBar / undefined` | 继承自 `ScrollView` |
| `sizeMode` | `PageViewSizeMode` | 页面尺寸模式 |
| `pageTurningSpeed` | `number` | 翻页速度 |
| `scrollThreshold` | `number` | 翻页阈值 |
| `autoPageTurningThreshold` | `number` | 自动翻页速度阈值 |
| `scrollBarTrackSnapToPage` | `boolean` | 拖动滚动条时是否吸附到页 |
| `indicator` | `PageViewIndicator / undefined` | 页码指示器 |
| `getCurrentPageIndex()` / `getPages()` / `scrollToPage()` | `() => number` / `() => readonly Entity[]` / `(idx: number, timeInSecond?: number) => void` | 常用页面查询与跳转 |
| `addPage()` / `insertPage()` / `removePage()` / `removeAllPages()` | `(page: Entity) => void` / `(page: Entity, index: number) => void` / `(page: Entity) => void` / `() => void` | 页面管理 |

`PageViewIndicator` 常用参数：
| 参数 | 类型 | 含义 |
|---|---|---|
| `spriteFrame` | `SpriteFrame / undefined` | 指示点图片 |
| `direction` | `ScrollDirection` | 水平或垂直 |
| `cellSize` | `Vector2` | 单个指示点尺寸 |
| `spacing` | `number` | 指示点间距 |

```typescript
import { PageView, PageViewIndicator, ScrollBar, ScrollDirection } from '@sar-creator/engine/addon-ui';
import { Layout, LayoutType, SpriteRenderer, UITransform } from '@sar-creator/engine/core';

const node = this.world.createEntity('PageView', UITransform, SpriteRenderer, PageView);
const view = this.world.createEntity('View', UITransform, SpriteRenderer);
const content = this.world.createEntity('Content', UITransform, Layout);
const barNode = this.world.createEntity('ScrollBar', UITransform, SpriteRenderer, ScrollBar);
const handle = this.world.createEntity('Handle', UITransform, SpriteRenderer);
const indicatorNode = this.world.createEntity('Indicator', UITransform, PageViewIndicator);
view.addChild(content);
barNode.addChild(handle);
node.addChild(view);
node.addChild(barNode);
node.addChild(indicatorNode);

const layout = content.getComponent(Layout)!;
layout.type = LayoutType.Horizontal;

for (let i = 0; i < 3; i++) {
    const page = this.world.createEntity(`Page${i + 1}`, UITransform, SpriteRenderer);
    content.addChild(page);
}

const pageView = node.getComponent(PageView)!;
pageView.direction = ScrollDirection.Horizontal;
pageView.content = content;
pageView.view = view;
const scrollBar = barNode.getComponent(ScrollBar)!;
scrollBar.handle = handle;
pageView.scrollBar = scrollBar;

const indicator = indicatorNode.getComponent(PageViewIndicator)!;
indicator.spriteFrame = dotSpriteFrame;
indicator.direction = ScrollDirection.Horizontal;
indicator.cellSize.set(18, 18);
indicator.spacing = 12;

pageView.initPages();
pageView.indicator = indicator;
```

## BlockInputEvents
`BlockInputEvents` 用来阻止触摸事件穿透。它会拦截命中自身的 `TouchStart`、`TouchMove`、`TouchEnd`、`TouchCancel`，并停止继续冒泡。节点需要有可命中的 `UITransform` 尺寸，页面需要注册 `InputSystem`。
```typescript
import { BlockInputEvents } from '@sar-creator/engine/addon-ui';
import { UITransform } from '@sar-creator/engine/core';

const modalMask = this.world.createEntity('ModalMask', UITransform, BlockInputEvents);
const ui = modalMask.getComponent(UITransform)!;
ui.width = 1920;
ui.height = 1080;
```

## VirtualJoystick
`VirtualJoystick` 是 SAR 独有控件，用来输出摇杆方向和力度。常见结构是根节点挂 `UITransform + VirtualJoystick`，子节点 `Background` 作为背景和触摸区域，`Handle` 作为摇杆手柄。页面需要注册 `InputSystem`。

常用参数：
| 参数 | 类型 | 含义 |
|---|---|---|
| `background` | `Entity / undefined` | 摇杆背景或触摸区域 |
| `handle` | `Entity / undefined` | 摇杆手柄，未设置时仍会输出状态，但不会同步手柄位置 |
| `dragRadius` | `number` | 最大拖拽半径，`0` 表示根据背景推导 |
| `deadZone` | `number` | 死区，范围 `0` 到 `1` |
| `interactable` | `boolean` | 是否可交互 |
| `active` | `boolean` | 只读，当前是否输入中 |
| `direction` | `Readonly<Vector2>` | 只读，归一化方向 |
| `magnitude` | `number` | 只读，力度 |
| `vector` | `Readonly<Vector2>` | 只读，方向乘力度 |
| `joystickState` | `IJoystickState` | 只读，包含 `active`、`direction`、`magnitude`、`vector` |

```typescript
import { JoystickEvent, JoystickEventMessage } from '@sar-creator/engine/addon-input';
import { VirtualJoystick } from '@sar-creator/engine/addon-ui';
import { SpriteRenderer, UITransform } from '@sar-creator/engine/core';

const node = this.world.createEntity('VirtualJoystickRoot', UITransform, VirtualJoystick);
const background = this.world.createEntity('Background', UITransform, SpriteRenderer);
const handle = this.world.createEntity('Handle', UITransform, SpriteRenderer);
background.addChild(handle);
node.addChild(background);

const joystick = node.getComponent(VirtualJoystick)!;
joystick.background = background;
joystick.handle = handle;
joystick.dragRadius = 56;
joystick.deadZone = 0.16;

const movement = joystick.vector;

node.on(JoystickEvent.Change, event => {
    const message = event as JoystickEventMessage;
    console.log(message.state.vector, message.state.magnitude);
});
```
