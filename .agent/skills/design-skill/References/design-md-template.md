# DESIGN.md 模板（Feed Design Skill）

将以下内容写入或合并到目标项目的 `DESIGN.md`。方括号内容为填写说明，交付时替换为实际值。

规则：

- 只保留**本次任务实际涉及**的章节
- 若本次只做 `MicroApp`，则不写 `OpenCard Design`
- 若本次只做 `OpenCard`，则不写 `MicroApp Design`
- 若本次同时涉及两端，可同时填写 `Shared Foundation`、`MicroApp Design`、`OpenCard Design`
- 不要因为模板存在某个章节，就机械补齐不需要的结构

---

## Shared Foundation

> 仅当本次同时影响 `MicroApp` 与 `OpenCard`，或这些规则明确属于共用设计基础时填写。若本次无共用层决策，可写“本次无”或整节省略。不要把它写成完整产品视觉规范总览。

### 设计目标

- **用户场景**：[如：推荐钓鱼地点 / 展示金价走势 / 发起赛事投票]
- **设计任务**：[如：帮助用户快速浏览 / 缩小选择范围 / 理解趋势变化]
- **核心输出**：[本次设计最终要帮助用户完成什么]

### 共用 Token / 组件 / 模块

| 类型 | 名称 | 用途 |
| --- | --- | --- |
| token | [如：TextPrimary / BgDefault] | [说明] |
| component | [如：Tag / Button / Icon] | [说明] |
| module | [如：Header / AI Analysis / Metrics] | [说明] |

规则：

- 这里只写**本次确实会同时影响两端**的共用项。
- 若某条规则只服务 `MicroApp` 或只服务 `OpenCard`，不要写在本节。
- 不要在本节补写与当前任务无关的全局品牌规范、完整设计语言说明或长期规划。

### 共用视觉约束

- **颜色**：必须来自 `References/Shared/Token.md`
- **字体**：必须来自既有 token 或字体层级文档
- **icon**：优先复用 `Assets/icon`
- **结构原则**：优先复用既有 pattern / module / component；不足时才生成受约束自定义结构


## MicroApp Design 小程序设计规范

> 仅当本次任务涉及 `MicroApp` 时填写。这里写页面级设计说明，不要误写成 widget 语义，也不要机械套用 OpenCard 的高度预算、降级规则、字段表结构。
> 页面结构优先遵循 `References/MicroApp/Page Layout.md`，视觉气质与容器克制原则优先遵循 `References/MicroApp/DefaultVisualLanguage.md`。

### 审美方向

- **方向**：[如：Dark Editorial / toy-like learning / 赛事信息流]
- **关键词**：[列表]
- **体验目标**：[希望用户感受到什么]
- **避免方向**：默认所有模块都使用卡片、卡片套卡片、大面积蓝紫渐变或默认渐变背景[其他不希望出现的风格]

### 视觉 Token

- **风格来源**：
  - 若用户**未明确指定** `MicroApp` 视觉风格，则优先遵循 `References/MicroApp/DefaultVisualLanguage.md`
  - 若用户**未明确指定**主题，则本次页面默认按浅色主题设计
  - 若用户**已明确指定** `MicroApp` 视觉风格，则以用户要求优先，可覆盖 `Shared` 中的样式与 token
  - 题材、意象、氛围、世界观描述默认不视为风格覆盖指令，除非用户直接提出视觉风格要求
- **页面背景**：[颜色 / 图片 / 渐变]
- **主色**：[token / 实际值]
- **强调色**：[token / 实际值]
- **文字色**：[token / 规则]
- **容器规则**：[如：是否使用透明暗色容器 / 是否使用实体卡片]

### 页面结构

> 这一节按本次页面真实内容自由组织，不要求固定成字段表；可直接按 `1. 2. 3.` 描述页面区块及其职责。


规则：

- 只写本次页面真实存在的区块
- 页面区块数量、顺序、内容均按当前功能决定，不预设固定模板
- 不预设必须包含 header / AI Analysis / CTA / 反馈面板
- 若使用既有 module，可在区块说明中直接标注 module 名称
- 若无对应 module，但允许受约束自由生成，可直接描述自定义结构

### 交互状态

- **Loading**：[如：如何呈现]
- **Empty**：[如：如何提示]
- **Error**：[如：如何提示与恢复]
- **成功 / 失败反馈**：[如：toast / 面板 / 页面态]

> 若当前页面不存在明显状态切换，可写“本次无特殊状态约束”。

### 动效约定

- [如：按钮点击反馈]
- [如：面板进入方式]
- [如：题目切换 / 列表切换 / 成功反馈]

> 若本次不强调动效，可整节省略。

### 导航栏与页面配置

- **导航栏**：[原生 / 自定义]
- **导航栏背景**：[颜色 / 规则]
- **导航栏标题**：[文案]
- **页面背景**：[全屏背景规则]

### 跨端注意

- [如：与 Feed 卡的风格衔接]
- [如：H5 预览降级]
- [如：优先使用 Tailwind / 页面 SCSS 承接动效]

## OpenCard Design 异形卡设计规范

> 仅当本次任务涉及 `OpenCard` 时填写。这里保留 widget 级强约束。

### 卡片目标

- **卡片任务**：[如：缩小候选范围 / 引导点击 / 快速理解信息]
- **核心输出**：[这张卡最终要帮助用户完成什么]

### Widget Layout

- **OpenCard 档位**：`L`（当前唯一支持）
- **容器宽度**：`screen width - 16px × 2`
- **容器内边距**：
  - `padding-top = 16px`
  - `padding-bottom = 16px`
  - `padding-left = 20px`
  - `padding-right = 20px`
- **容器高度**：
  - 由内部元素排版决定；**排版完成后总高度 ≤ `375px`**（含内边距），**不用 `max-height` 截断**
  - 当前固定使用 **`L` 档位**；在 ≤ `375px` 内，内容主区尽量撑满 `.widget-root` 100% 可用高度
- **横向预算**：
  - 所有内部模块宽度都基于去除左右内边距后的可用内容区宽度
  - 不允许内部模块、内容卡片、图片块、按钮块超出左右边界后被裁切

### 高度预算拆分

> 必填。不要只写“总高不超过 375px”，必须把高度拆到区块 / module 级别。

| 区块 / 模块 | 预估高度 | 最大行数 / 数量 | 超出时处理 |
| --- | --- | --- | --- |
| [如：Header] | [px / 紧凑-中等-宽松] | [如：title 1 行，subtitle 1 行] | [压缩 / 删减 / 调整结构] |
| [如：AI Analysis] | [px / 密度判断] | [如：正文 2 行] | [如：先压缩为 1 行，再删除] |
| [如：Entity List] | [px / 密度判断] | [如：2 items / 3 items] | [如：先减 item 数，再删次要字段] |

- **总高核对**：[明确写出预算总和，并确认 ≤ `375px`]
- **禁止情况**：不得通过重叠、遮挡、负 margin、绝对定位叠压来“塞下内容”

### Widget 容器颜色（硬约束）

> 按 `References/OpenCard/Widget Layout.md → Widget 容器颜色硬约束` 原样填写。

| 属性 | Token | 实际值 | CSS 变量 | 应用节点 |
| --- | --- | --- | --- | --- |
| 外层背景 | BgDefault | `rgba(255,255,255,0.08)` | `--widget-bg` | `.widget-root` |
| 外层边框 | LineSubtle | `rgba(255,255,255,0.08)` | `--widget-border` | `.widget-root` |

### 信息架构

- **Pattern**：[如：Recommendation / Trend / Vote / custom]
- **对象类型**：[product / content / store / place / viewpoint / custom]
- **信息层级**：按最终视觉顺序列出本次实际存在的层级
  1. [如：标题区]
  2. [如：指标区]
  3. [如：实体区]
  4. [如：操作区]
- **必显信息**：[列表]
- **可降级信息**：[列表]

规则：

- 只写本次目标明确需要的层级与结构，不因模板示例自动补充额外模块
- 先确定实际需要哪些信息，再决定是否需要具体 module
- 底部 CTA / 按钮不是默认必带层级，只有在用户明确要求、pattern 明文要求或 module 明文要求时才可出现

### 模块组合

按视觉顺序列出最终模块结构：

1. [如：Header（title + subtitle）]
2. [如：AI Analysis]
3. [如：Product Entity × 3]

规则：

- 若使用既有 module，直接写 module 名称
- 若无对应 module，但允许受约束自由生成，写自定义结构名称并在下文补充规范
- 不得为了“补齐结构”自动新增底部 CTA / 按钮，若本次目标、pattern、module 均未明确要求，则不生成按钮模块

### 字段规范

| 区块 / 模块 | 字段 | 内容要求 | 行数 / 数量上限 | 说明 |
| --- | --- | --- | --- | --- |
| [module] | [field] | [展示什么内容] | [如：1 line / 2 items] | [补充说明] |

### 视觉 Token 引用

#### 颜色

| 用途 | Token / 规则 |
| --- | --- |
| 标题文字 | [token] |
| 正文文字 | [token] |
| 辅助信息 | [token] |
| 分割线 / 线条 | [token] |

#### 内部背景（默认无）

> **如无特殊要求**：widget 内不另设背景色；仅 `.widget-root` 为 `BgDefault` → `rgba(255,255,255,0.08)`，其余 **transparent**。

| 模块 / 区块 | 背景 Token → 实际值 | 是否允许 |
| --- | --- | --- |
| 默认（全部内部区块） | 无 → transparent | 是 |
| [module 名，若无则删行] | [仅当用户明确要求或 Module/Component 规范明文规定] | 例外 |

#### 字体

| 用途 | Token / 规则 |
| --- | --- |
| 主标题 | [token / 字体层级] |
| 正文 | [token / 字体层级] |
| 辅助文本 | [token / 字体层级] |
| 数字 / 强调信息 | [token / 字体层级] |

#### 间距与圆角

| 用途 | Token / 规则 |
| --- | --- |
| 模块间距 | [token] |
| 组件内间距 | [token] |
| 圆角 | [token] |

### 自定义结构规范

> 若本次完全使用既有 pattern / module，可写“本次无”。

- **自定义结构名称**：[如：timeline / hero-title / custom summary block]
- **结构说明**：[最终应长成什么样]
- **可复用组件**：[如：Tag / Button / Icon / Avatars]
- **视觉约束**：
  - 颜色必须来自 `References/Shared/Token.md`
  - 字号 / 字重 / 行高必须来自既有 token 或已定义字体层级
  - 外层布局必须遵守 `References/OpenCard/Widget Layout.md`
  - icon 优先复用 `Assets/icon`

### 降级规则

- **第一优先保留**：[列表]
- **可压缩信息**：[列表]
- **可删除信息 / 区块**：[列表]
- **模块删减顺序**：[按先后写清楚，如：subtitle → AI Analysis → 第 3 条内容]
- **高度不够时处理顺序**：
  1. 压缩可选信息
  2. 删除次要模块
  3. 调整结构表达（如减少 item 数 / 合并弱信息 / 去掉次要区块）

### CSS / 实现映射

- **背景色**：将「Widget 容器颜色」映射到 `.widget-root`（`--widget-bg` / `--widget-border`）；内部区块背景若有，单独列出选择器与 Token
- **高度**：
  - 高度由内部排版撑开；交付前确认 `padding + 内部块 + 间距` 合计 ≤ `375px`
  - **禁止** `.widget-root { max-height: 375px; overflow: hidden; }` 作为控高手段
  - 当前 OpenCard 固定为 **`L` 档位**：`.widget-root { height: 100%; display: flex; flex-direction: column; box-sizing: border-box; }`；内容主区 `flex: 1; min-height: 0;`
  - **禁止**使用重叠、绝对定位叠压、负 margin、translateY 补救超高问题
- **宽度**：
  - 所有内部模块宽度必须基于 widget 内容区宽度计算，不得按 widget 总宽度直接铺满
  - 若使用 `width: 100%`，其最终宽度仍必须计入自身 `padding`、`border`、描边等占位
  - **禁止** `overflow: hidden`、遮罩或裁边作为横向控宽补救手段
- **需要实现的语义区块**：[如：header / body / entity-list]
- **实现限制**：[如：不得使用未定义 token / 不得突破 widget 高度 / widget 背景规则见 `References/OpenCard/Widget Layout.md`]

## 依赖的 References

- [如：References/Shared/Token.md]
- [如：References/Shared/Icon.md]
- [如：References/Shared/Modules/Header 标题组.md]
- [如：References/MicroApp/Page Layout.md]
- [如：References/MicroApp/DefaultVisualLanguage.md]
- [如：References/OpenCard/Widget Layout.md]
- [如：References/OpenCard/Patterns/Recommendation 推荐.md]

## TODO

- [当前还未覆盖、但后续需要补充的结构或规则]
