# Lynx 渲染 CSS 兼容参考

本文档供 AI 在生成、迁移、审查 Lynx 页面、组件、样式和布局时使用。文档只以 Web CSS 已有能力为基线，说明这些 Web CSS 写法在 Lynx 中的差异、限制和替代方案。

本文档不作为 Web CSS 教程，也不展开超出 Web CSS 基线的能力。生成代码时应优先使用 Web CSS 也具备的表达方式，例如 `flex`、`grid`、显式尺寸、CSS 变量、视口单位和 JS class 切换。

## 目录

- [0. 使用策略](#0-使用策略)
- [1. 生成硬规则](#1-生成硬规则)
- [2. 核心差异](#2-核心差异)
- [3. Web CSS 能力差异表](#3-web-css-能力差异表)
- [4. 常用替代方案](#4-常用替代方案)
- [5. Review Checklist](#5-review-checklist)
- [6. Debug 顺序](#6-debug-顺序)

## 0. 使用策略

AI 生成、迁移、Review 时，按以下顺序使用本文档：

1. 先识别输入写法属于哪类 Web CSS 能力。
2. 再检查该能力在 Lynx 中是 supported、diff、partial 还是 unsupported。
3. 如果 Lynx 行为和 Web 不一致，按本文档的替代方案重写。
4. 替代方案优先选 Web CSS 也支持的写法。
5. 不要引入超出 Web CSS 基线的布局属性、单位或样式作为默认方案。

### 状态标记

| 标记 | 含义 | AI 行为 |
| --- | --- | --- |
| ✅ supported | Lynx 中可按常规 CSS 使用 | 可直接生成 |
| 🔁 diff | Lynx 支持但行为、默认值或边界条件与 Web 不同 | 必须按差异规则生成 |
| ⚠️ partial | 仅部分属性、值、平台或场景支持 | 只在条件明确时生成 |
| 🚫 unsupported | Lynx 中不支持或解析但不生效 | 禁止生成，使用替代方案 |

## 1. 生成硬规则

这些规则优先级最高。

- 不要把 Web 浏览器默认布局行为直接套到 Lynx。
- 不要依赖 Web block formatting context 的隐式宽度、margin collapse、float、table layout。
- Flex 容器的直接子元素必须显式声明 shrink 策略：使用独立 `flex-shrink`，或完整三值 `flex: <grow> <shrink> <basis>`；为减少简写推导歧义，生成代码时使用完整三值，不要生成 `flex: 1`。
- 不要用不同 `flex-shrink` 权重分配溢出宽度；负空间会按 `flex-shrink * flex base size` 参与分配，并且 Lynx 不会隐式套用 Web 的自动最小内容尺寸保护。跨 Web / Lynx 布局应改为统一 basis 的 `flex-grow` 分配、显式尺寸或固定项 `flex-shrink: 0`。
- 不要使用超出 Web CSS 基线的 CSS 扩展作为通用替代方案。
- 不要为响应式生成 `@media`；使用 `rem + vw`、`vw/vh` 或 JS class 切换。
- **【默认必须】** 宿主 widget 高度双档：约 `300px` 核心内容不裁切；约 `375px` 内容饱满、无大面积空白。根布局必须用 `flex` 列 + `height: 100%` + `vh`/`%`/`flex` 把多余高度吃进主内容（细则见 `opencard.md`「高度双档硬约束」）；禁止 `@media`、纵向滚动兜底，或只按 300 写死偏小尺寸导致 375 空旷。
- 不要生成 `::before` / `::after`；需要生成内容时增加真实节点。
- 不要生成结构伪类选择器，例如 `:first-child`、`:last-child`、`:nth-child()`。
- 直接文本节点支持；只有需要独立文本样式、选择器命中、换行/省略控制或文本组件能力时才使用 `Text` 并添加 class。
- `Text` 是最小文本布局节点，不作为 Flex 或 Grid 容器；不要在 `Text` 上设置 `display: flex`、`display: grid`、`flex-direction`、`flex-wrap`、`flex-flow`、`justify-content`、`align-items`、`align-content` 或 `gap`。多个节点的排列由外层 `View` 承担。
- 固定宽高、没有纵向 padding 或占位边框的单行 `Text`，使用 `text-align: center` 水平居中，并将 `line-height` 设置为与 `height` 相同以垂直居中；不要仅为单字符徽标额外增加 `View`。多行文本不使用该技巧。
- 父级通过 `display: none` 隐藏包含 `Text` 的子树时，把 `overflow: hidden` 与 `display: none` 写在同一个隐藏父级 selector；不要把 workaround 加到 `Text` 本身、无关祖先或正常显示态容器。
- 图片应设置明确尺寸、宽高比例或容器约束，并且只能使用 PNG / WebP / JPG 等位图资源。
- 不要在 CSS 中生产或引用 SVG 图片：禁止 `url("*.svg")`、`data:image/svg+xml`、SVG base64、`image/svg+xml`、远端 SVG URL，以及基于 SVG 的 `background-image`、`mask-image`、`list-style-image`。
- `z-index` 必须配合 `position`；不要通过纵向滚动容器、sticky 或 move 手势制造层级依赖。
- 动画优先使用 `transform` 和 `opacity`。

## 2. 核心差异

### 2.1 默认布局行为

Web 默认布局通常按 block / flow 行为理解，块级子元素经常表现为填满父容器宽度。Lynx 默认布局行为不同，不能假设子元素自动填满父元素。

以下尺寸和布局转换只适用于 `View` 等结构容器。`Text` 需要与其他节点排列时，把 Flex / Grid 布局设置在其外层 `View`，不要把 `Text` 改成布局容器。

Web 常见写法：

```css
.parent {
  width: 200px;
}

.child {
  /* 在 Web block layout 中通常表现为填满父元素宽度 */
}
```

Lynx 中需要显式表达尺寸或布局：

```css
.parent {
  width: 200px;
  display: flex;
  flex-direction: column;
}

.child {
  width: 100%;
}
```

嵌套元素需要逐层明确尺寸链路：

```css
.grandparent {
  width: 100px;
  height: 100px;
  display: flex;
  flex-direction: column;
}

.parent {
  width: 100%;
  height: 100%;
}

.child {
  width: 100%;
  height: 100%;
}
```

### 2.2 盒模型默认值

Lynx 默认按 `border-box` 理解尺寸。Web 浏览器默认通常是 `content-box`。

如果需要 Web 迁移后的尺寸一致，应显式写出盒模型：

```css
* {
  box-sizing: content-box;
}
```

或在新代码中统一显式使用：

```css
* {
  box-sizing: border-box;
}
```

注意：`box-sizing` 只能解决尺寸计算差异，不能解决 float、table、margin collapse、默认 body margin、百分比高度链路等布局差异。

### 2.3 Margin Collapsing

Web 中相邻垂直 margin 可能折叠。Lynx 中 margin 不折叠，两个 margin 会相加。

Web 迁移前：

```css
.a {
  margin-bottom: 20px;
}

.b {
  margin-top: 20px;
}
```

Lynx 中等效间距需要改为单边 margin：

```css
.a {
  margin-bottom: 20px;
}

.b {
  margin-top: 0;
}
```

如果父容器使用 flex 或 grid，优先用 `gap`：

```css
.list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.item {
  margin: 0;
}
```

父子 margin 也不会折叠。迁移时不要让父容器 margin 和第一个/最后一个子元素 margin 同时参与间距。

### 2.4 Negative Values

负 margin 可用于重叠或回拉，但应谨慎控制布局边界。

```css
.badge {
  margin-left: -8px;
}
```

负 padding 在 Web 中是无效值，Lynx 中可能被解析并参与布局，造成差异。不要生成负 padding。

```css
.bad {
  padding-bottom: -1px;
}

.fixed {
  padding-bottom: 0;
}
```

### 2.5 根元素与默认间距

Web 的 `body` 可能有浏览器默认 margin。Lynx 根元素不要假设存在这些默认样式；OpenCard 是宿主中的固定 widget，也不要把普通 H5 页面 margin 或安全区 padding 搬到卡片根节点。

OpenCard 根节点应直接承接宿主卡位，并显式建立尺寸链路：

```css
.opencard-root {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
}
```

### 2.6 文本换行与省略

直接文本节点支持。需要对文本单独设置换行、省略、颜色、字号等样式时，应给文本建立可命中的节点或 class。

需要换行：

```css
.body-text {
  white-space: normal;
}
```

单行省略：

```css
.one-line {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
```

### 2.7 z-index 与固定容器

`z-index` 需要配合定位：

```css
.overlay {
  position: relative;
  z-index: 10;
}
```

opencard 不生成纵向滚动容器。需要叠层时，在固定 widget 容器内显式建立 stacking context，不要依赖纵向滚动上下文、sticky 或滚动跟随：

```css
.widget-layer {
  position: relative;
  z-index: 0;
}

.widget-layer .overlay {
  position: absolute;
  z-index: 10;
}
```

嵌套组件的内部元素非必要不要添加 `z-index`。确需在内部叠加遮罩、角标或浮层时，由组件根节点建立局部 stacking context，内部浮层只在该局部上下文中使用 `z-index`。不要把嵌套子元素的数值与外部兄弟节点直接比较：

```css
.component-layer {
  position: relative;
  z-index: 0;
}

.component-overlay {
  position: absolute;
  z-index: 1;
}
```

## 3. Web CSS 能力差异表

### 3.1 Display

本节的 Flex / Grid 容器能力只适用于 `View` 等结构容器。`Text` 的布局边界见 [3.6 Text](#36-text)。

| Web CSS 写法 | Lynx 状态 | 差异 | 替代方案 |
| --- | --- | --- | --- |
| `display: block` | 🔁 diff | 在部分模式中可能可解析，但不能依赖 Web block layout 的自动填宽、BFC、margin collapse | 对 `View` 等结构容器使用 `display: flex; flex-direction: column;`，并显式设置子元素宽高 |
| `display: inline` | 🚫 unsupported | 不能用 inline 布局模拟文本流 | 移除该声明；直接文本可保留；需要独立样式时使用文本节点组件或 class |
| `display: inline-block` | 🚫 unsupported | 不能用 inline-block 做行内盒 | 结构布局改用外层 `View` 的 Flex / Grid；固定尺寸单行 `Text` 使用显式宽高、`text-align` 和 `line-height` |
| `display: flex` | ✅ supported | 仅用于 `View` 等结构容器；不要依赖未显式声明的主轴方向、对齐和收缩边界 | 显式写出 `flex-direction`、`justify-content`、`align-items` 和子项 shrink 策略；不要用于 `Text` |
| `display: grid` | ✅ supported | 支持 Grid 子集，简写和命名线受限 | 使用 `grid-template-*`、`grid-*-start/end`、`gap` |
| `display: table*` | 🚫 unsupported | table layout 不可用 | 用 CSS Grid 表达行列 |
| `display: list-item` | 🚫 unsupported | 列表 marker 不可用 | 用真实节点或文本内容模拟 marker |
| `display: contents` | 🚫 unsupported | 不能移除盒但保留子节点参与布局 | 保留容器或重构层级 |
| `display: none` | 🔁 diff | 可以隐藏父级并移除布局占位，但当前 Lynx 渲染中，其 `Text` 子节点仍可能残留显示 | 在同一个隐藏父级 selector 中同时写 `display: none` 与 `overflow: hidden` |

当隐藏内容中包含 `Text` 时，把 workaround 限定在隐藏状态：

```tsx
<View className={hidden ? "content is-hidden" : "content"}>
  <Text className="content-text">{message}</Text>
</View>
```

```css
.content.is-hidden {
  display: none;
  overflow: hidden;
}
```

`overflow: hidden` 必须与 `display: none` 落在同一个隐藏父级 selector。不要把它写到 `.content` 的正常状态或 `.content-text` 上，否则可能裁掉正常显示内容，也没有命中需要兜底的父级渲染边界。

### 3.2 Flex

| 能力 | Lynx 状态 | 规则 |
| --- | --- | --- |
| `flex-direction` | ✅ supported | 显式写 `row` / `column` |
| `flex-wrap` | ✅ supported | 需要换行时使用 |
| `flex-flow` | ✅ supported | 可用；复杂场景建议拆开 |
| `justify-content` | 🔁 diff | 不依赖默认值，显式声明；不要把默认对齐当作 Web 的 `flex-start` |
| `align-items` | ✅ supported | 可用 |
| `align-self` | ✅ supported | 可用 |
| `align-content` | ✅ supported | 多行时使用 |
| `flex-grow` | ✅ supported | 可用 |
| `flex-shrink` | 🔁 diff | 每个 flex item 必须显式声明；仅在主轴可用空间不足时触发；Lynx 不会隐式套用 Web 的自动最小内容尺寸保护 |
| `flex-basis` | ⚠️ partial | 不要用 `min-content` 表达内容最小尺寸；该值在 `flex-basis` 中会按 `0px` 处理 |
| `flex` | ✅ supported | 简写能力可用；生成代码时使用完整三值，例如 `flex: 1 1 0`、`flex: 0 0 auto`，避免依赖简写推导 |
| `order` | ✅ supported | 可用，但不要用来替代语义顺序 |
| `gap`, `row-gap`, `column-gap` | ✅ supported | 推荐用于间距 |

跨 Web / Lynx 保持一致时，溢出收缩不要写成“不同宽度 + 不同 `flex-shrink`”：

```css
.bad-a {
  width: 200px;
  flex-shrink: 1;
}

.bad-b {
  width: 400px;
  flex-shrink: 2;
}
```

如果需要按比例占位，使用统一 basis 的 grow 分配，并显式声明可收缩边界：

```css
.stable-a {
  flex-grow: 1;
  flex-shrink: 1;
  flex-basis: 0;
  min-width: 0;
}

.stable-b {
  flex-grow: 2;
  flex-shrink: 1;
  flex-basis: 0;
  min-width: 0;
}
```

如果是固定尺寸、图标、按钮或不能被压缩的内容，显式锁定：

```css
.fixed {
  flex-grow: 0;
  flex-shrink: 0;
  flex-basis: auto;
}
```

如果文本、图片或嵌套内容不应被压缩，显式设置 `flex-shrink: 0` 或主轴方向的 `min-width` / `min-height`。如果希望 Web 预览接近 Lynx 的收缩效果，Web 侧也要显式设置 `min-width: 0` 或 `min-height: 0`，不要依赖浏览器自动最小内容尺寸。

推荐写法：

```css
.row {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  gap: 12px;
}

.main {
  flex-grow: 1;
  flex-shrink: 1;
  flex-basis: 0;
  min-width: 0;
}
```

### 3.3 Grid

| Web CSS 能力 | Lynx 状态 | 差异 | 替代方案 |
| --- | --- | --- | --- |
| `grid-template-columns` | ✅ supported | 固定长度、`fr`、`repeat()` 可用 | 可直接使用 |
| `grid-template-rows` | ✅ supported | 基础值可用 | 可直接使用 |
| `grid-auto-columns` / `grid-auto-rows` | ✅ supported | 可用 | 可直接使用 |
| `grid-auto-flow` | ✅ supported | `row`、`column`、`dense` 等可用 | 可直接使用 |
| `gap` / `row-gap` / `column-gap` | ✅ supported | 可用 | 推荐用于行列间距 |
| `justify-items` | ✅ supported | 可用于 Grid 单元格内水平对齐 | 使用 `start`、`center`、`end`、`stretch` |
| `justify-self` | ✅ supported | 可用于单个 Grid item 水平对齐 | 使用 `auto`、`start`、`center`、`end`、`stretch` |
| `align-items` | 🔁 diff | Grid 垂直对齐值使用 Flex 风格值 | 使用 `flex-start`、`center`、`flex-end`、`stretch`、`baseline` |
| `align-self` | 🔁 diff | 单个 Grid item 垂直对齐也使用 Flex 风格值 | 使用 `auto`、`flex-start`、`center`、`flex-end`、`stretch`、`baseline` |
| `grid-column` | 🚫 unsupported | 简写不可用 | 用 `grid-column-start` / `grid-column-end` |
| `grid-row` | 🚫 unsupported | 简写不可用 | 用 `grid-row-start` / `grid-row-end` |
| `grid-area` | 🚫 unsupported | 简写不可用 | 拆成 start/end |
| named grid lines | 🚫 unsupported | 命名线不可用 | 使用数字线或 class |
| `subgrid` | 🚫 unsupported | 不可用 | 展平结构或复制 grid 定义 |
| complex `minmax()` | ⚠️ partial | 复杂 intrinsic size 组合可能不一致 | 使用固定长度、`fr` 或 JS 计算 |

正确：

```css
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.wide {
  grid-column-start: 1;
  grid-column-end: 3;
}
```

错误：

```css
.wide {
  grid-column: 1 / 3;
}
```

### 3.4 Position

| Web CSS 写法 | Lynx 状态 | 差异 | 替代方案 |
| --- | --- | --- | --- |
| `position: static` | 🚫 unsupported | 不要显式生成 | 移除声明或使用 `position: relative` |
| `position: relative` | ✅ supported | 可用 | 可直接使用 |
| `position: absolute` | ✅ supported | 需明确 containing block 和方向 | 显式设置 `top/right/bottom/left` |
| `position: fixed` | 🔁 diff | 参考系和 stacking 会受宿主 widget 视口影响 | OpenCard 内优先使用普通 Flex 分区或父级 `position: relative` + 子级 `absolute`；确需 `fixed` 时必须目标端验证 |
| `position: sticky` | 🚫 unsupported | opencard 不提供可依赖的纵向滚动上下文，sticky 依赖滚动能力 | 改为固定区域内的 `position: relative` / `absolute` 叠层 |
| `z-index` | ✅ supported | 需要配合定位；不要依赖纵向滚动上下文 | 父容器必要时加 `position: relative; z-index: 0;` |
| logical inset | ✅ supported | `inset-inline-start/end` 可用 | RTL 场景优先使用 |

### 3.5 Box Model

| Web CSS 能力 | Lynx 状态 | 差异 | 替代方案 |
| --- | --- | --- | --- |
| `width` / `height` | ✅ supported | 百分比依赖父级明确尺寸 | 建立完整尺寸链路 |
| `min-width` / `min-height` | ✅ supported | 可用 | 可直接使用 |
| `max-width` / `max-height` | ✅ supported | 可用 | 可直接使用 |
| `aspect-ratio` | ✅ supported | 可用 | 图片和比例容器推荐 |
| `margin` | 🔁 diff | 无 margin collapse | 用单边 margin 或 `gap` |
| `margin-inline-start/end` | ✅ supported | 逻辑方向 margin 可用 | RTL 场景优先使用 |
| `padding` | 🔁 diff | 不要使用负值 | 负值改为 `0` 或重写布局 |
| `padding-inline-start/end` | ✅ supported | 逻辑方向 padding 可用 | RTL 场景优先使用 |
| `border` | ✅ supported | 可用 | 可直接使用 |
| `border-radius` | ✅ supported | 可用 | 可直接使用 |
| logical border radius | ✅ supported | 逻辑方向圆角可用 | 使用 `border-start-start-radius`、`border-start-end-radius`、`border-end-start-radius`、`border-end-end-radius` |
| `box-sizing` | 🔁 diff | 默认值与 Web 常见默认不同 | 显式设置 |
| `box-shadow` | ✅ supported | 可用 | 可直接使用 |
| `overflow` / `overflow-x` / `overflow-y` | ⚠️ partial | opencard 允许 `hidden` 等裁剪/省略用途，也允许 `overflow-x: auto` / `scroll` 配合 `overflow-y: hidden` 表达明确横向滚动；禁止 `overflow-y: auto` / `scroll` 或用 `overflow: auto` / `scroll` 承接纵向溢出 | 横向内容带固定高度和宽度预算；纵向内容收敛、显式尺寸、单行省略 |
| `clip-path` | ⚠️ partial | 复杂形状需验证 | 简化形状或使用位图图片资产 |
| `mask-image` | ⚠️ partial | 复杂 mask 支持需目标端确认；不得使用 SVG mask | 目标端验证后仅使用非 SVG 资源 |

### 3.6 Text

| Web CSS 能力 | Lynx 状态 | 差异 | 替代方案 |
| --- | --- | --- | --- |
| `color` | ✅ supported | 可用 | 可直接使用 |
| `font-size` | ✅ supported | 可用 | 响应式用 `rem` |
| `font-weight` | ✅ supported | 可用 | 可直接使用 |
| `font-family` | ✅ supported | 字体可用性依赖平台 | 优先系统字体 |
| `font-style` | ✅ supported | 可用 | 可直接使用 |
| `line-height` | ✅ supported | 可用；固定高度单行 `Text` 可用它做垂直居中 | 无纵向 padding 或占位边框时设置为与 `height` 相同；多行文本使用正常行高 |
| `text-align` | ✅ supported | 可用；需要明确的文本行盒宽度 | 固定宽度 `Text` 水平居中使用 `text-align: center` |
| `text-decoration` | ✅ supported | 可用 | 可直接使用 |
| `text-indent` | ⚠️ partial | 部分支持；`calc()` 可用于该属性 | 目标端确认后使用，或用 padding/margin 表达缩进 |
| `text-overflow: clip/ellipsis` | ✅ supported | 只支持常见值 | 配合 `white-space` 和 `overflow` |
| `white-space: normal/nowrap` | ✅ supported | 只生成这两个值 | 其他值不要生成 |
| `white-space: pre/pre-wrap/pre-line/break-spaces` | 🚫 unsupported | 不可用 | 使用真实换行节点、数据预处理或简化排版 |
| `word-break` | 🚫 unsupported | 不可用 | 控制容器宽度、`white-space`、ellipsis |
| `overflow-wrap` / `word-wrap` | 🚫 unsupported | 不可用 | 控制文本节点宽度和换行策略 |
| `word-spacing` | 🚫 unsupported | 不可用 | 用文本内容或布局间距重构 |
| `hyphens` | 🚫 unsupported | 不可用 | 不生成 |
| `tab-size` | 🚫 unsupported | 不可用 | 数据层替换 tab 或使用显式空白节点 |
| `text-transform` | 🚫 unsupported | 不可用 | 在数据层转换文本 |
| `letter-spacing` | ⚠️ partial | 需目标端确认 | 目标端确认后使用；否则用文本内容或布局间距调整 |
| `vertical-align` | ⚠️ partial | 不适合作为通用布局方案 | 固定高度单行 `Text` 使用 `line-height` 等于高度；多个节点由外层 `View` 使用 Flex / Grid 对齐 |
| `direction` | ✅ supported | 支持 `ltr`、`rtl`、`normal` 等方向值 | RTL 场景可用，并配合逻辑属性 |
| `unicode-bidi` | 🚫 unsupported | 不可用 | 用数据层 bidi 处理或拆分节点 |
| `writing-mode` | 🚫 unsupported | 不可用 | 必要时用 transform 旋转 |
| `text-orientation` | 🚫 unsupported | 不可用 | 不生成 |

`Text` 可以作为父级 Flex / Grid 的 item，按需使用 `flex-shrink`、`flex-grow`、`flex-basis` 或 `align-self`；这不等于把 `Text` 自身变成布局容器。禁止的是 `display: flex`、`display: grid`、`justify-content`、`align-items` 等容器属性。

固定尺寸的单行徽标直接使用 `Text`，不额外包裹只用于居中的 `View`：

```tsx
<Text className="option-key">A</Text>
```

```css
.option-key {
  width: 18px;
  height: 18px;
  color: #face15;
  background-color: #161823;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  line-height: 18px;
  text-align: center;
  white-space: nowrap;
  flex-shrink: 0;
}
```

这里 `text-align: center` 负责水平居中，`line-height: 18px` 与 `height: 18px` 相等，负责单行文字的垂直居中。若紧凑态把高度改成 `16px`，必须同步把 `line-height` 改成 `16px`。该方案仅适用于单行且没有纵向 padding 或占位边框的 `Text`；存在这些盒模型占位时，应按内容区高度计算行高。多行文本使用正常行高，多个节点的交叉轴对齐由外层 `View` 承担。

不要生成：

```css
.option-key {
  display: flex;
  align-items: center;
  justify-content: center;
}
```

多行省略不要迁移 Web 的 `-webkit-line-clamp` / `display: -webkit-box` 组合。单行省略用 `white-space: nowrap`、`overflow: hidden`、`text-overflow: ellipsis` 和明确宽度；多行内容优先摘要化、减行，或只使用目标端已经确认的文本截断能力。

### 3.7 Selectors

| Web Selector | Lynx 状态 | 差异 | 替代方案 |
| --- | --- | --- | --- |
| tag selector | ✅ supported | 可用 | 可直接使用 |
| class selector | ✅ supported | 推荐 | 优先使用 |
| ID selector | ✅ supported | 可用但不推荐滥用 | 优先 class |
| universal selector | ✅ supported | 可用但可能扩大匹配范围 | 谨慎使用 |
| descendant selector | ✅ supported | 可用 | 可直接使用 |
| child selector | ✅ supported | 可用 | 可直接使用 |
| adjacent sibling | ✅ supported | 可用 | 可直接使用 |
| general sibling | ✅ supported | 复杂场景谨慎 | 优先 class |
| attribute presence / exact match | ✅ supported | 可用 | 可直接使用 |
| attribute substring match | ⚠️ partial | 部分匹配能力有限 | 优先 class |
| `[attr~="value"]` | 🚫 unsupported | 不可用 | 使用 class |
| `:active` | ✅ supported | 可用 | 可直接使用 |
| `:focus` | ✅ supported | 可用 | 可直接使用 |
| `:hover` | ⚠️ partial | 平台相关 | 不作为移动端唯一反馈 |
| `:root` | ✅ 仅 `opencard/src/app.css` | 只有全局 `app.css` 允许；页面/组件 CSS、`base.css`、`:root` 组合选择器（如 `:root, page`）、`@media` 内 `:root` 一律禁止 | 变量上移 `app.css` 或定义在局部 class；主题用 `.dark` |
| `:not()` | ✅ supported | 不要嵌入 unsupported selector | 简化使用 |
| structural pseudo classes | 🚫 unsupported | 解析但不匹配 | 在 JSX/数据层添加 class |
| `:is()` / `:where()` / `:has()` | 🚫 unsupported | 不可用 | 拆成明确 class |
| `:disabled` / `:enabled` | 🚫 unsupported | 可被解析但不参与匹配 | 用 `.disabled` class |
| `:checked` | 🚫 unsupported | 可被解析但不参与匹配 | 用 state class |
| `::placeholder` | ✅ supported | 可用 | 可直接使用 |
| `::selection` | ✅ supported | 可用 | 可直接使用 |
| `::before` / `::after` | 🚫 unsupported | 不生成内容 | 增加真实节点 |
| `::first-line` / `::first-letter` | 🚫 unsupported | 不可用 | 用真实节点或数据层拆分 |
| `::marker` | 🚫 unsupported | 列表 marker 不可用 | 用真实节点模拟 marker |
| `::backdrop` | 🚫 unsupported | 不可用 | 用真实遮罩节点 |

替代 structural pseudo：

```jsx
{items.map((item, index) => (
  <View className={index === 0 ? 'item first' : 'item'} />
))}
```

```css
.item.first {
  margin-top: 0;
}
```

替代 generated content：

```jsx
<View className="label">
  <Text className="required">*</Text>
  <Text>{label}</Text>
</View>
```

```css
.label {
  display: flex;
  flex-direction: row;
}

.required {
  color: red;
}
```

### 3.8 Units and Values

| Web CSS 单位/值 | Lynx 状态 | 差异 | 替代方案 |
| --- | --- | --- | --- |
| `px` | ✅ supported | 可用 | 可直接使用 |
| `%` | ✅ supported | 百分比高度依赖父级高度 | 建立父级尺寸链路 |
| `vw` / `vh` | ✅ supported | 可用 | 响应式推荐 |
| `rem` | ✅ supported | 可用 | 响应式推荐 |
| `em` | ✅ supported | 可用 | 可直接使用 |
| `cm` / `mm` / `in` / `pt` / `pc` | 🚫 unsupported | 不可用 | `px` / `rem` |
| `ch` / `ex` | 🚫 unsupported | 不可用 | `px` / `em` / `rem` |
| `vmin` / `vmax` | ⚠️ partial | 视口最小/最大值支持不完整 | 使用 `vw` / `vh` |
| `max-content` | ✅ supported | 可用 | 可直接使用 |
| `fit-content` | ✅ supported | 可用 | 可直接使用 |
| `min-content` | ⚠️ partial | `flex-basis` 中不要用 | 使用 `auto`、固定值或 JS 计算 |
| `currentColor` | ⚠️ partial | 支持不完整 | 显式颜色变量 |
| `inherit` / `initial` | ✅ supported | 可用 | 谨慎使用 |
| `auto` | ✅ supported | 常规尺寸和 margin 场景可用 | 可直接使用 |
| `none` | ✅ supported | 常见重置值可用 | 可直接使用 |

样式来自 Web、设计系统或外部配置时，不支持的单位必须在输出 Lynx 样式前完成转换。物理单位不会在 Lynx 运行时自动归一化为 `px`；例如 `1in` 可按 CSS 绝对长度规则转换为 `96px`。不要把该规则类推到 `ch`、`ex` 等字体相关单位。

推荐响应式基准：

```css
page {
  font-size: calc(100vw / 23.4375);
}

.title {
  font-size: 1.125rem; /* 18px @ 375px */
}

.body {
  font-size: 0.875rem; /* 14px @ 375px */
}
```

### 3.9 Functions

| Web CSS 函数 | Lynx 状态 | 差异 | 替代方案 |
| --- | --- | --- | --- |
| `calc()` | ⚠️ partial | 仅用于长度相关属性 | 只能在本文档 allowlist 中使用 |
| `var()` | ✅ supported | 可用 | 推荐用于主题和 tokens |
| `env(safe-area-inset-*)` | ✅ supported | 引擎能力可用，但 OpenCard 宿主通常已经分配卡位 | 仅在宿主契约明确要求且目标端验证后使用，不要默认加到卡片根节点 |
| other `env()` | 🚫 unsupported | 不可用 | 使用平台 API 或 JS |
| `min()` | 🚫 unsupported | 不可用 | JS 计算、class 切换或明确尺寸 |
| `max()` | 🚫 unsupported | 不可用 | JS 计算、class 切换或明确尺寸 |
| `clamp()` | 🚫 unsupported | 不可用 | `rem + vw` 或 JS class |
| `linear-gradient()` | ✅ supported | 可用 | 简单渐变可直接使用 |
| `radial-gradient()` | ✅ supported | 可用 | 简单渐变可直接使用 |
| `cubic-bezier()` | ✅ supported | 可用；控制点超出常见 Web 范围时需目标端验证 | 严格对齐 Web 动效时使用 Web 标准范围内的显式曲线 |
| `steps()` | 🔁 diff | 必须包含 direction | 使用 `steps(5, end)`，不要写 `steps(5)` |
| timing keywords | 🔁 diff | `ease`、`ease-in-out`、`ease-in-ease-out` 映射可能不同于 Web 标准曲线 | 严格对齐 Web 动效时使用显式 `cubic-bezier()` |

`calc()` allowlist：

- 尺寸：`width`、`height`、`min-width`、`max-width`、`min-height`、`max-height`
- 定位：`top`、`right`、`bottom`、`left`
- 盒模型：`margin-*`、`padding-*`
- 逻辑属性：`margin-inline-start/end`、`padding-inline-start/end`、`inset-inline-start/end`
- Flex/Grid 间距：`flex-basis`、`gap`、`row-gap`、`column-gap`、`grid-row-gap`、`grid-column-gap`
- 文本：`font-size`、`text-indent`
- 视觉：`perspective`

`calc()` 正确：

```css
.card {
  width: calc(100% - 32px);
  margin-inline-start: calc(var(--space) * 2);
}
```

`calc()` 不要用于枚举、颜色、整数、圆角、transform：

```css
.bad {
  flex-direction: calc(row);
  color: calc(#ff0000);
  z-index: calc(10);
  border-radius: calc(8px + 2px);
}
```

`steps()` 支持的 direction：

- `start`
- `jump-start`
- `end`
- `jump-end`
- `jump-none`
- `jump-both`

以下关键字可用，但 `ease`、`ease-in-out`、`ease-in-ease-out` 在 Lynx 内部可能映射为同一种时间函数：

- `linear`
- `ease`
- `ease-in`
- `ease-out`
- `ease-in-out`
- `ease-in-ease-out`
- `step-start`
- `step-end`

### 3.10 At-rules

| Web CSS At-rule | Lynx 状态 | 差异 | 替代方案 |
| --- | --- | --- | --- |
| `@media` | 🚫 unsupported | 不生效 | `rem + vw`、`vw/vh`、JS class |
| `@supports` | 🚫 unsupported | 不可用 | 构建期或运行时能力分支 |
| `@layer` | 🚫 unsupported | 不可用 | 常规 CSS 顺序 |
| `@charset` | 🚫 unsupported | 不生成 | 交给构建系统 |
| `@namespace` | 🚫 unsupported | 不生成 | 不使用 |
| `@import` | ⚠️ partial | 构建链路相关 | 优先用项目构建 import |
| `@font-face` | ⚠️ partial | 字体格式和加载依赖平台 | 优先系统字体或项目确认方案 |
| `@keyframes` | ⚠️ partial | 基础动画可用，高级特性需验证 | 保持简单 keyframes |

### 3.11 Animation

| Web CSS 能力 | Lynx 状态 | 差异 | 替代方案 |
| --- | --- | --- | --- |
| `transition` | ✅ supported | 可用 | 优先 transition transform/opacity |
| `animation` | ⚠️ partial | 基础动画可用，高级组合需验证 | 保持 keyframes 简单 |
| `animation-*` | ⚠️ partial | 常见属性可用，高级组合需验证 | 避免复杂组合 |
| `transform` | ✅ supported | 推荐动画属性 | 可直接使用 |
| `opacity` | ✅ supported | 推荐动画属性 | 可直接使用 |
| `will-change` | ⚠️ partial | 是否产生预期优化效果需要目标端确认 | 减少动画范围，优先优化动画属性 |
| `width/height/margin/padding` animation | ✅ supported | 可表达，但容易触发布局计算 | 优先改用 transform/opacity |

示例：

```css
.button {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.button:active {
  transform: scale(0.98);
  opacity: 0.8;
}
```

基础 keyframes：

```css
@keyframes fadeIn {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.fade-in {
  animation: fadeIn 0.3s ease-out;
}
```

### 3.12 Background and Visual

| Web CSS 能力 | Lynx 状态 | 差异 | 替代方案 |
| --- | --- | --- | --- |
| `background` | ⚠️ partial | 常见简写可用；带有 attachment 等 Web 背景槽位时不要直接迁移 | 拆成 `background-color`、`background-image`、`background-size`、`background-position`、`background-repeat` |
| `background-color` | ✅ supported | 可用 | 可直接使用 |
| `background-image` | ✅ supported | 可用；不得引用 SVG 图片、SVG data URI 或 SVG base64 | 使用渐变或 PNG / WebP / JPG 等位图资源 |
| `background-size` | ✅ supported | 可用 | 可直接使用 |
| `background-position` | ✅ supported | 可用 | 可直接使用 |
| `background-repeat` | ✅ supported | 可用 | 可直接使用 |
| `background-origin` / `background-clip` | ✅ supported | 可用 | 可直接使用 |
| `background-attachment` | 🚫 unsupported | 不支持 Web 背景和滚动容器绑定语义 | 移除 attachment；只保留颜色、图片、repeat、position 等可表达槽位 |
| `opacity` | ✅ supported | 可用 | 可直接使用 |
| `visibility` | ✅ supported | 可用 | 需要移除布局时用 `display: none` |
| `transform` | ✅ supported | 可用 | 可直接使用 |
| `transform-origin` | ✅ supported | 可用 | 可直接使用 |
| `perspective` | ⚠️ partial | 谨慎使用 | 简化 3D 效果 |
| `transform-style` | 🚫 unsupported | 不可用 | 不生成 |

多图层 `background-image` 中不要用 `none` 作为透明占位层。删除某一层时，应同步删除其他 `background-*` 列表中相同索引的值；必须保留独立视觉层时，使用嵌套 `View` 拆分背景层。

### 3.13 Interaction and Scroll

| Web CSS 能力 | Lynx 状态 | 差异 | 替代方案 |
| --- | --- | --- | --- |
| `pointer-events` | 🚫 unsupported | 不可用 | 用条件渲染、透明度、移出交互区域或事件层级控制 |
| `cursor` | 🚫 unsupported | 不可用 | 不生成，交互反馈用状态样式 |
| `user-select` | ⚠️ partial | 部分支持，平台行为需确认 | 目标端确认后使用；否则用组件或平台能力控制选择 |
| `resize` | 🚫 unsupported | 不可用 | 不生成，使用组件状态或 JS 调整尺寸 |
| `scroll-behavior` | 🚫 unsupported | 不可用；不要为横向滚动补平滑滚动，纵向滚动仍禁止 | 内容收敛、分页态切换或弹层式状态切换 |
| `scroll-snap-*` | 🚫 unsupported | 不可用；不要用 CSS scroll snap 表达横向轮播或吸附 | 横向轮播使用 `Swiper` 组件自身能力 |
| `overscroll-behavior` | 🚫 unsupported | 不可用；不要依赖滚动边界行为 | 不生成纵向滚动容器；横向滚动不依赖 overscroll |

### 3.14 Lists, Counters, Generated Content, Tables

| Web CSS 能力 | Lynx 状态 | 差异 | 替代方案 |
| --- | --- | --- | --- |
| `content` | 🚫 unsupported | 不能配合伪元素生成内容 | 增加真实节点 |
| `quotes` | 🚫 unsupported | 不可用 | 在数据或文本内容中直接写引号 |
| `counter-*` | 🚫 unsupported | CSS counter 不可用 | 在数据层计算序号 |
| `list-style-type` | 🚫 unsupported | 列表 marker 不可用 | 用真实节点模拟 marker |
| `list-style-image` | 🚫 unsupported | 列表图片 marker 不可用；不得用 SVG marker | 用真实位图图片/文本节点 |
| `list-style-position` | 🚫 unsupported | 不可用 | 用外层 `View` 的 Flex / Grid 组织 marker 和内容；marker `Text` 保持为文本节点 |
| `caption-side` | 🚫 unsupported | table caption 不可用 | 使用普通节点控制标题位置 |
| `table-layout` | 🚫 unsupported | table layout 不可用 | 用 CSS Grid 显式列宽 |
| `border-collapse` | 🚫 unsupported | table border 合并不可用 | 用 grid `gap`、背景色和单元格边框模拟 |
| `border-spacing` | 🚫 unsupported | table spacing 不可用 | 用 grid/flex `gap` |
| `empty-cells` | 🚫 unsupported | table empty-cell 语义不可用 | 条件渲染或显式空节点样式 |

## 4. 常用替代方案

### 4.1 Block Flow to Flex

Web 迁移前：

```css
.page {
  width: 100%;
}

.section {
  margin-bottom: 16px;
}
```

Lynx 推荐：

```css
.page {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section {
  width: 100%;
  margin: 0;
}
```

### 4.2 Float to Flex

Web 迁移前：

```css
.avatar {
  float: left;
  margin-right: 8px;
}
```

Lynx 推荐：

```css
.profile {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
}

.avatar {
  width: 40px;
  height: 40px;
}

.name {
  flex-grow: 1;
  flex-shrink: 1;
  flex-basis: 0;
  min-width: 0;
}
```

### 4.3 Table to Grid

Web 迁移前：

```css
.table {
  display: table;
  border-spacing: 2px;
}

.row {
  display: table-row;
}

.cell {
  display: table-cell;
  width: 50px;
  height: 30px;
}
```

Lynx 推荐：

```css
.table {
  display: grid;
  grid-template-columns: repeat(3, 50px);
  gap: 2px;
}

.cell {
  height: 30px;
  border: 1px solid;
}
```

不能准确迁移的场景：

- 依赖 table automatic column width algorithm。
- 依赖 table-cell 的垂直对齐语义。
- 依赖 border-collapse 的精确渲染。

### 4.4 Inline and Inline-block

Web 迁移前：

```css
.tag {
  display: inline-block;
  padding: 4px 8px;
}
```

Lynx 推荐：

```css
.tags {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  padding: 4px 8px;
}
```

### 4.5 Media Query to Fluid Layout

不要生成：

```css
@media (min-width: 768px) {
  .layout {
    flex-direction: row;
  }
}
```

使用流式尺寸：

```css
page {
  font-size: calc(100vw / 23.4375);
}

.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.card {
  flex: 1 1 40vw;
  min-width: 0;
}
```

或使用 JS class：

```jsx
<View className={isWide ? 'layout wide' : 'layout narrow'}>
  <MainContent />
</View>
```

```css
.layout {
  display: flex;
}

.layout.narrow {
  flex-direction: column;
}

.layout.wide {
  flex-direction: row;
}
```

### 4.6 Generated Content to Real Node

Web 迁移前：

```css
.label::before {
  content: '*';
  color: red;
}
```

Lynx 推荐：

```jsx
<View className="label">
  <Text className="required">*</Text>
  <Text>{label}</Text>
</View>
```

```css
.label {
  display: flex;
  flex-direction: row;
  gap: 2px;
}

.required {
  color: red;
}
```

### 4.7 Structural Selector to Class

Web 迁移前：

```css
.item:first-child {
  margin-top: 0;
}

.item:nth-child(2n) {
  background-color: #f5f5f5;
}
```

Lynx 推荐：

```jsx
{items.map((item, index) => (
  <view
    className={[
      'item',
      index === 0 ? 'first' : '',
      index % 2 === 1 ? 'even' : '',
    ].join(' ')}
  />
))}
```

```css
.item.first {
  margin-top: 0;
}

.item.even {
  background-color: #f5f5f5;
}
```

### 4.8 Safe Area

OpenCard 是宿主卡位中的固定 widget，不是独立全屏页面。不要默认给 `page` 或卡片根节点添加 `env(safe-area-inset-*)` padding，也不要用 `position: fixed` 模拟底部操作区；这些写法会压缩宿主已经分配好的内容区域。

只有宿主契约明确要求卡片自行处理安全区，并且经过目标端验证时，才使用 `env(safe-area-inset-*)`。普通底部操作区使用固定 widget 内的 Flex 分区，浮层使用父级 `position: relative` 与子级 `position: absolute`。

### 4.9 Image and SVG Size

`Image` 与 CSS 图片源需要明确尺寸、比例或父级尺寸链路，且必须是 PNG / WebP / JPG 等位图资源；不要通过 `Image`、CSS 背景、mask、inline style 或数据字段使用 `.svg`、SVG data URI、SVG base64 或远端 SVG URL。确需 SVG 时按 `components.md` 使用 Taro `Svg` 组件，并为 `Svg` 自身或父级建立明确尺寸链路。

```css
.cover {
  width: 100%;
  aspect-ratio: 16 / 9;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
}
```

### 4.10 Sticky

opencard 不生成纵向滚动容器，因此不要使用 `position: sticky`。需要固定头部、角标、浮层或底部操作区时，用固定 widget 内的 flex 分区、`position: relative` / `absolute` 和显式高度链路表达。

```css
.widget-root {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.widget-footer {
  flex-shrink: 0;
}
```

## 5. Review Checklist

生成或审查 Lynx CSS 时检查：

- [ ] 没有依赖 Web block layout 的自动填宽和 BFC 行为。
- [ ] `View` 等结构容器需要纵向排列时使用 `display: flex; flex-direction: column;`；没有把该规则套到 `Text`。
- [ ] 子元素需要填满父容器时显式设置 `width: 100%`、`height: 100%` 或 flex 规则。
- [ ] Flex 容器的直接子元素都显式声明了 `flex-shrink`，或使用完整三值 `flex: <grow> <shrink> <basis>`；没有 `flex: 1` 这类省略 shrink / basis 的简写。
- [ ] 没有用不同 `flex-shrink` 权重分摊溢出；跨 Web / Lynx 的比例布局使用统一 basis 的 `flex-grow`、显式尺寸或固定项 `flex-shrink: 0`。
- [ ] 没有用 `display: inline`、`inline-block`、`table*`、`contents`、`list-item`。
- [ ] 包含 `Text` 的隐藏父级在同一个隐藏状态 selector 中同时设置了 `display: none` 与 `overflow: hidden`；workaround 没有加到 `Text` 或正常显示态容器。
- [ ] 没有用 `float` / `clear`。
- [ ] 没有显式生成 `position: static`。
- [ ] 没有依赖 margin collapsing。
- [ ] Grid 没有使用 `grid-column` / `grid-row` / `grid-area` 简写。
- [ ] 没有 `@media`，响应式使用 `rem + vw`、`vw/vh` 或 JS class。
- [ ] 页面根布局已按约 `300px` 防裁切 + 约 `375px` 饱满（无大面积空白）用 `flex` 列 + `height: 100%` + `vh`/`%`/`flex` 分配（见 `opencard.md`）。
- [ ] 没有 unsupported pseudo：`:first-child`、`:nth-child()`、`:has()` 等。
- [ ] 除 `opencard/src/app.css` 外，任何 CSS（含页面/组件/`base.css`）不出现 `:root`；已对全部非 `app.css` 的 CSS `grep ":root"` 且命中为 0（含 `:root, page`、`@media` 内等变体）。
- [ ] 没有 `::before` / `::after`，生成内容使用真实节点。
- [ ] `:disabled`、`:checked` 等状态通过 class 实现。
- [ ] `Text` 没有使用 `display: flex`、`display: grid`、`flex-direction`、`justify-content`、`align-items`、`align-content` 或 `gap`；需要排列多个节点时使用外层 `View`。
- [ ] 固定宽高、无纵向 padding 或占位边框的单行 `Text` 使用 `text-align: center` 与等于 `height` 的 `line-height` 居中；高度变化时同步更新行高。
- [ ] 文本需要换行时设置 `white-space: normal`。
- [ ] 单行省略同时处理 `white-space`、`overflow`、`text-overflow` 和明确宽度；多行截断没有迁移 `-webkit-line-clamp` / `display: -webkit-box`。
- [ ] `Image` 和 CSS 图片源有明确尺寸、`aspect-ratio` 或父级尺寸链路。
- [ ] CSS 和 `Image` 没有引用 SVG 图片、`.svg`、`data:image/svg+xml`、`image/svg+xml`、SVG base64 或远端 SVG URL；确需 SVG 时按 `components.md` 使用 Taro `Svg` 组件，并具有明确尺寸链路。
- [ ] 没有把 `background-attachment` 或多图层 `none` 占位直接迁移到 Lynx 背景样式。
- [ ] `z-index` 配合 `position`。
- [ ] 嵌套组件内部非必要不添加 `z-index`；确需浮层时由组件根建立局部 stacking context，没有跨 stacking context 直接比较父子数值。
- [ ] 没有默认给卡片根节点添加 safe-area padding，也没有用 `position: fixed` 模拟固定 widget 内的操作区。
- [ ] 没有生成 `position: sticky`、`overflow-y: auto`、`overflow-y: scroll`、会产生纵向滚动的 `overflow: auto` / `overflow: scroll` 或依赖纵向滚动上下文的层级方案；横向滚动仅使用固定高度的 `overflow-x` 场景。
- [ ] 动画优先使用 `transform` 和 `opacity`。
- [ ] 没有 `min()`、`max()`、`clamp()`。
- [ ] 没有 `pointer-events`、`cursor`、`resize`、`scroll-behavior`、`scroll-snap-*`、`overscroll-behavior` 等 unsupported 交互/滚动 CSS。
- [ ] 没有 `counter-*`、`quotes`、`list-style-*`、`table-layout`、`border-collapse`、`border-spacing` 等 unsupported 列表/table CSS。
- [ ] 没有负 padding。
- [ ] 没有超出 Web CSS 基线的单位、布局属性或样式作为默认替代方案。

## 6. Debug 顺序

1. 检查是否依赖 Web block / inline / float / table 默认行为。
2. 检查父子尺寸链路，尤其是百分比高度和嵌套空容器。
3. 检查 flex 直接子元素是否显式声明 `flex-shrink`，或使用完整三值 `flex: <grow> <shrink> <basis>`。
4. 检查是否用 `flex-shrink` 权重分摊溢出；这类布局改为统一 basis 的 `flex-grow`、显式尺寸或固定项 `flex-shrink: 0`。
5. 检查 margin 是否因为无 collapse 而叠加。
6. 检查 selector 是否 unsupported 或解析但不匹配。
7. 检查 Grid 是否用了 Web 简写。
8. 检查 `@media`、`::before`、`:nth-child()` 等 Web-only 写法。
9. 检查隐藏父级中的 `Text` 是否仍残留显示；如果是，在同一个隐藏父级 selector 中配对 `display: none` 与 `overflow: hidden`。
10. 检查是否误把 `Text` 设为 Flex / Grid 容器；固定高度单行文字是否使用 `text-align: center` 和与高度一致的 `line-height`。
11. 检查文本是否需要 `white-space: normal` 或省略组合，单行省略是否有明确宽度。
12. 检查 `Image`、CSS 图片源和 `Svg` 是否有明确尺寸链路。
13. 检查 `z-index` 是否配合 `position`，并确认没有跨 stacking context 比较数值，也没有引入纵向滚动上下文、sticky 或 move 手势依赖。
14. 检查单位、函数和 `calc()` 使用范围。
15. 如果仍有 diff，再确认当前 Lynx 版本、平台和编译模式。
