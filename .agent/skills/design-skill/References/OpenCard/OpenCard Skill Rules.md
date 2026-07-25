# OpenCard Skill Rules

## 定义

用于定义 `OpenCard` / 异形卡生成时的专属决策规则。

这份文档只在当前任务涉及 `OpenCard` 时读取。

## 适用范围

适用于：

- `OpenCard only`
- `both` 中的 `OpenCard` 部分

不适用于：

- `MicroApp` 页面设计
- `Shared` token / component / module 的通用定义

## 决策顺序

生成 `OpenCard Design` 时，按以下顺序决策：

1. 理解用户意图与卡片任务
2. 判断对象类型与信息类型
3. 选择最合适的 pattern
4. 选择 module 组合
5. 做 widget 高度预算
6. 决定字段保留、裁剪与降级方式
7. 检查是否存在可复用的 component / icon / token
8. 若现有 pattern / module 不足，再生成受约束的自定义结构
9. 写入 `OpenCard Design`



## 背景图规则

涉及 `CardBackgroundUrl`、背景图生图 / 拼接 / 上传时，必须额外读取：

`References/OpenCard/CardBackgroundUrl.md`

规则：

- `OpenCard` 背景图不得直接使用原始生图或未拼接版本作为最终 `CardBackgroundUrl`
- 涉及 `CardBackgroundUrl` 时，必须完成取色 → convert 拼接 → 上传 CDN 后，才能写入 `feed-card.json`
- `CardBackgroundUrl` 与算色主题色不属于 `DESIGN.md` 范畴
- 背景终稿只写入 `feed-card.json`
- `DESIGN.md` 仅描述 widget / module / token 等卡片 UI 设计


## 核心原则

### 1. 优先复用

- 优先使用已定义 pattern
- 若没有完全匹配的 pattern，则优先组合已定义 module
- 若 module 内部已有明确组件约束，优先复用已有 component

### 2. Shared 优先

- 颜色、字体、圆角、通用 icon、通用 component，优先从 `Shared` 继承
- surface 专属文档只负责补充各自独有的布局、容器、背景、交互密度与写法要求

### 3. 受约束的自由生成

当用户需求超出已定义 pattern / module / component，但仍属于常见信息表达结构时，允许 AI 生成受约束自定义结构。

必须同时满足：

- 颜色必须来自 `Token.md`
- 字号 / 字重 / 行高必须来自既有 token 或已定义字体层级
- 能复用已有 component 时优先复用
- icon 优先从 `Assets/icon` 选择
- 不得发明脱离设计系统的新视觉语言

### 4. 相近 entity 允许复用

- 若当前对象类型没有专用 entity，可复用字段结构最接近的已定义 entity
- 复用时必须删除不适用字段，不得保留错误业务语义
- 若既无专用 entity，也无可稳定复用的相近 entity，再标记 `TODO`

### 5. 高度与溢出处理

- 当前 `OpenCard` 固定使用 `L` 档位
- widget 高度由内部排版决定；排版完成后总高度必须 `<= 375px`
- 禁止使用 `max-height` 截断作为控高手段
- `375px` 是最终渲染硬上限，必须在 `DESIGN.md` 中拆成模块级预算

规则：

- 每个主要区块 / module 都应明确预估高度、最大行数 / 数量、超出时处理方式
- 内容装不下时，先压缩可选信息
- 再删除次要模块
- 最后再调整结构表达，如减少 item 数、合并弱信息、去掉次要区块
- 不允许通过内容重叠、模块互相覆盖的方式“塞下更多内容”

### 6. 宽度与裁切处理

- widget 内所有模块、卡片、内容块都必须完整落在可用内容区宽度内
- 不允许出现内容块超出左右边界后被裁切的情况
- pattern / module / 自定义结构的宽度预算，默认都基于 widget 去除左右内边距后的可用内容区宽度

规则：

- 若某模块使用 `width: 100%`，其最终视觉宽度仍必须计入自身 `padding`、`border`、描边等占位
- 不允许通过 `overflow: hidden`、遮罩或容器裁边隐藏横向超出的内容块
- 横向放不下时，优先处理顺序为：收紧内部左右间距 → 减少同一行元素数量 → 改为上下排布 → 删除次要元素
- 不允许保留“右侧 / 左侧被裁掉一部分”的结果
- 不允许通过负 margin、绝对定位越界、translate 横向补位把内容硬塞进 widget

### 7. 内部结构默认规则

- 除非用户明确要求，或现有 pattern / module / component 文档已明确规定，否则 widget 内部默认仅保留外层主容器
- 如无特殊要求，widget 内不再使用其他背景色；仅 `.widget-root` 使用 `BgDefault`
- 内部信息块优先通过间距、字重、字号、颜色层级、分割线区分
- 不默认新增独立背景块、子卡片容器或额外圆角包裹层

## DESIGN.md 写法要求

- `OpenCard Design` 只写 widget 级结构、模块组合、字段、背景与高度预算
- 不写实现代码
- 不写 `CardBackgroundUrl`、背景图 URL、算色 `MainColor` / `StyleColor`
- widget 背景按 `References/OpenCard/Widget Layout.md` 写入「Widget 容器颜色」
- 若使用受约束自定义结构，必须显式标注
- 若存在未覆盖能力，使用 `TODO` 标记，不编造

## 禁止事项

- 禁止跳过 `References/OpenCard/Widget Layout.md` 直接自由决定外层尺寸
- 禁止 widget 根容器背景偏离 `Widget 容器颜色硬约束`
- 禁止在无特殊要求时给 widget 内部 module / 区块叠加额外背景色
- 禁止用 `max-height: 375px` 或 `overflow: hidden` 掩盖 widget 超高
- 禁止用 `overflow: hidden`、遮罩或裁边掩盖 widget 内部模块横向出界
- 禁止把 `MicroApp` 的页面语义反向套到 `OpenCard`
