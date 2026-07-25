# 自定义 Feed 卡组件能力参考

本 reference 是 OpenCard Taro 组件能力的单一事实源，负责组件白名单、公共属性、不支持/差异属性，以及 `Svg`、`Canvas` 等特殊组件。TSX 输出结构与事件见 `${SKILL_DIR}/references/opencard/taro-dsl.md`；Taro 运行时 API 与 `useCardTaro` 见 `${SKILL_DIR}/references/opencard/api.md`；CSS 渲染差异见 `${SKILL_DIR}/references/opencard/rendering.md`。

## 读取时机

- 生成或审查 `@tarojs/components` 导入。
- 生成或审查组件属性、组件类型、`Svg`、`Canvas`、表单控件和图片。
- 从 Web/H5/普通小程序组件迁移到自定义 Feed 卡。
- 排查构建报错中的未知组件、未知属性、SVG 渲染或 Canvas 配置问题。

## 组件导入与白名单

- 业务代码只从 `@tarojs/components` 导入实际使用的 Taro 组件，不从浏览器 DOM、普通小程序私有组件或主应用组件库导入组件替代。
- 当前组件白名单为：`Text`、`View`、`Image`、`Icon`、`Map`、`Video`、`Swiper`、`SwiperItem`、`Slider`、`Progress`、`Button`、`Switch`、`Radio`、`RadioGroup`、`Checkbox`、`CheckboxGroup`、`Form`、`Label`、`Input`、`Textarea`、`Canvas`、`Svg`。
- `ScrollView` 仍不在当前 OpenCard 组件白名单内，`MovableArea`、`MovableView` 等拖拽组件不支持。固定 widget 内容超出时，应减项、摘要化或切换局部状态，不要生成纵向滚动容器。横向信息带用 CSS `overflow-x` 表达（见 `${SKILL_DIR}/references/opencard/rendering.md`），横向轮播用白名单内 `Swiper`；不要通过白名单外组件或业务层 `onTouchMove`、drag、pan、swipe、全局 move 监听来模拟滚动、滑动或拖拽。滚动/手势完整四类划分见 `${SKILL_DIR}/references/opencard/opencard.md`「交互硬约束」。
- 不要生成浏览器 HTML 标签或原生 SVG 标签承接组件能力，例如 `div`、`span`、`img`、`button`、`svg`、`path`、`circle`、`defs`。

## 公共属性

- 白名单组件支持 Taro 常规 `className`、`style`、`id`、`data-*` 等公共属性；静态样式优先写 CSS class，`style` 只承接动态几何值或平台补丁。
- 白名单组件支持 `__lynx_timing_flag?: string`，首屏 Actual FMP 必须通过该属性标在一个真实 Taro 节点上。
- 离散事件和 `onXxxCatch` 的写法由 `taro-dsl.md` 约束；组件 reference 不重复维护事件规则。

## 不支持或有差异的属性

| 组件 | 不生成的属性 / 事件 | 行为差异或替代说明 |
| --- | --- | --- |
| `Text` | `space`；旧写法 `selectable`；不要依赖 `decode` 控制解码 | `decode` 设置无效，目标端默认会对 HTML 实体解码；连续空格和换行用真实文案、CSS white-space 或布局节点处理。`Text` 不作为 Flex / Grid 容器，布局与居中规则见 `rendering.md`。 |
| `Image` | `lazyLoad`、`svg`；`mode` 不使用 `widthFix`、`heightFix`、`top`、`bottom`、`left`、`right`、组合裁剪值；不要依赖 `webp` 开关 | `mode` 仅使用 `scaleToFill`、`aspectFit`、`aspectFill`、`center`；`webp` 属性设置无效，Lynx 默认可解析 WebP；SVG 统一使用 `Svg`。 |
| `Button` | `hoverStartTime`、`hoverStayTime`、`hoverStopPropagation` | 如需无边框按钮，使用 `hideBorder?: boolean`；点击态和 hover 态用业务 class 表达。 |
| `Form` | `conversionTarget`、`clueComponentId` | 不生成普通小程序线索组件相关表单扩展属性。 |
| `Input` | `clueType` | 不生成线索分发相关属性；表单字段只使用常规 `name`、`value`、输入事件等能力。 |
| `Textarea` | `autoHeight`、`disableDefaultPadding`、`showConfirmBar`、`clueType` | 多行输入区域使用固定高度或父容器约束，不靠 `autoHeight` 撑开固定 widget；不生成线索相关属性。 |
| `Swiper` / `SwiperItem` | `displayMultipleItems`、`easingFunction` | 指示点颜色 `indicatorColor` / `indicatorActiveColor` 仅使用 `rgb()` / `rgba()` 格式；多项露出用固定尺寸、`previousMargin` / `nextMargin` 或静态横向布局替代。 |
| `Video` | `loop`、`controls`、`vslideGesture`、`vslideGestureInFullscreen`、`enableProgressGesture`、`enablePlayGesture`、`enablePlayInBackground`、`showMuteBtn`、`showPlaybackRateBtn`、`showScreenLockButton`、`showCastingButton`、`showProgress`、`showBottomProgress`、`playbackRateList`、`direction`、`signature`、`definition`、`posterSize`、`durationLimit`、`encryptedToken`、`enableDarkWaterMark` | 视频只做轻量播放展示，不生成全屏控制、手势调节、投屏、后台小窗、倍速、清晰度、水印、试看和加密播放能力。 |
| `Video` events | `onWaiting`、`onLoadedMetaData`、`onControlTap`、`onEnterBackground`、`onCloseBackground`、`onLeaveBackground`、`onControlsToggle`、`onPlayBackRateChange` | 只使用基础播放状态、时间进度和错误事件；不要依赖控件、小窗、倍速或元数据事件驱动 UI。 |
| `Canvas` | `canvasId` | 使用 `id` / `type`。需要 Canvas 的页面配置 `renderOptions.lynx.enableCanvas = true`。 |
| `Svg` | `context`、`Image svg` | `Svg` 是 Lynx/OpenCard 的 SVG 承载组件，使用 `src` 或 `content`；不要通过 `Image` 承载 SVG。 |

`Progress`、`Switch`、`Radio`、`RadioGroup`、`Checkbox`、`CheckboxGroup`、`Map`、`Video`、`Swiper`、`SwiperItem`、`Slider` 已在白名单内。除上表列出的禁用属性、事件和行为差异外，可以使用其 OpenCard 类型允许的属性；不要为了还原普通小程序完整表面而生成类型中不存在的属性。

## 特殊组件

### Map

- `Map` 可用于展示明确中心点和轻量地图标注，常用属性包括 `longitude`、`latitude`、`scale`、`markers`、`polyline`、`circles`、`controls` 以及点击/标记/区域变化事件。
- 地图必须有明确宽高或比例容器，不能依赖内容自然撑开。
- 不要把 `Map` 当作可自由拖拽的业务画布；业务交互应使用组件自身事件和离散状态切换。

### Video

- `Video` 可用于轻量视频展示，常用属性包括 `src`、`poster`、`autoplay`、`muted`、`initialTime`、`objectFit`，常用事件包括 `onPlay`、`onPause`、`onEnded`、`onTimeUpdate`、`onError`。
- 不生成 `controls`、`loop`、手势调节、后台小窗、倍速、清晰度、投屏、水印、试看、加密播放等普通小程序完整播放器属性；具体列表见上方「不支持或有差异的属性」。
- 视频区域必须有明确尺寸链路，避免在固定 widget 内挤压其他信息。
- 封面与视频资源应来自稳定 URL 或项目静态资源；不要用外部不稳定临时链接作为关键首屏资源。

### Swiper / SwiperItem

- `Swiper` 必须配合 `SwiperItem` 使用；每个轮播项放在 `SwiperItem` 内。
- 可使用 `indicatorDots`、`indicatorColor`、`indicatorActiveColor`、`current`、`currentItemId`、`autoplay`、`interval`、`duration`、`circular`、`previousMargin`、`nextMargin` 和 `onChange` 等 OpenCard 类型允许的属性；`indicatorColor` / `indicatorActiveColor` 只写 `rgb()` / `rgba()`。
- 不生成 `displayMultipleItems` 或 `easingFunction`。
- 允许使用 `Swiper` 组件自身的横向轮播能力；不要用它兜底承接无限内容或纵向内容溢出，也不要在业务层补写 `onTouchMove` / swipe 手势。

### Slider

- `Slider` 可使用 `value`、`min`、`max`、`step`、`disabled`、`showValue`、`activeColor`、`backgroundColor`、`blockColor`、`blockSize`、`onChange`、`onChanging` 等 OpenCard 类型允许的属性。
- `Slider` 只用于明确的数值选择，不用于拖拽布局、跟手动画或模拟进度条滚动。
- 如果业务传入受控 `value`，应在 `onChange` / `onChanging` 中按需要回写状态，避免业务状态与组件内部拖动值长期不一致。

### Svg

`Svg` 是自定义 Feed 卡唯一合法的 SVG 承载组件，从 `@tarojs/components` 导入：

```tsx
import { Svg } from '@tarojs/components'

<Svg className="brand-mark" src="https://example.com/icon.svg" />
<Svg className="inline-mark" content="<svg viewBox=\"0 0 24 24\">...</svg>" />
```

- `src?: string`：SVG 资源地址，可以是网络 URL 或本地静态资源路径。
- `content?: string`：内联 SVG 字符串。TT/Card 走原生 `svg` 能力。
- 禁止写 `context`；旧文档中的 `context` 表达已废弃。
- 禁止在 `Image src`、CSS `background-image`、`mask-image`、`list-style-image`、inline style、业务数据字段或远端普通图片字段中使用 `.svg`、`image/svg+xml`、`data:image/svg+xml` 或 SVG base64。
- `Svg` 必须有明确尺寸链路：给组件自身或父容器设置宽高、比例或固定布局区域，避免默认尺寸撑破布局。

### Canvas

- `Canvas` 只用于静态绘制、首帧绘制、定时动画或点击触发的离散重绘。
- 不要绑定或实现 `onTouchMove` / 拖拽 / 滑动 / 跟手绘制能力。
- 不生成 `canvasId`。用 `id` 标识节点。
- 页面使用 Canvas 时，在页面 `config.ts` 中声明：

```ts
export default definePageConfig({
  renderOptions: {
    lynx: {
      enableCanvas: true
    }
  }
})
```

若同时读取 `${SKILL_DIR}/references/common/canvas-2d.md`，本文件的 OpenCard 限制优先：common canvas 中的拖拽、移动、跟手绘制示例不适用于自定义 Feed 卡。

## 组件迁移自查

- [ ] `@tarojs/components` 只导入真实使用且属于白名单的组件。
- [ ] 未生成浏览器 HTML 标签、原生 SVG 标签或白名单外 Taro 组件。
- [ ] 未使用本文件列出的禁用属性，也未为了兼容普通小程序完整表面补写类型中不存在的属性。
- [ ] 静态样式通过 `className` 连接 CSS；`style` 只承接动态几何值或平台补丁。
- [ ] Actual FMP 标记写在支持 `__lynx_timing_flag` 的真实 Taro 节点上。
- [ ] SVG 只通过 `Svg src/content` 承载，没有 `context`、`Image` SVG、CSS SVG、inline style SVG 或业务数据字段 SVG。
- [ ] 如果使用 `Swiper` / `Slider`，只使用组件自身交互能力，没有自写 move、drag、pan、swipe 或全局 move 监听。
- [ ] 嵌套组件的内部元素非必要不添加 `z-index`；确需浮层时由组件根建立局部 stacking context，没有跨 stacking context 直接比较父子数值。
- [ ] 使用 `Canvas` 时已在页面 `config.ts` 声明 `renderOptions.lynx.enableCanvas = true`，且没有 move、拖拽、滑动或跟手绘制。
