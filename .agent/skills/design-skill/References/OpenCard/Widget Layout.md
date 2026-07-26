# Widget Layout

## 定义
用于定义 widget 外层容器的全局布局规则，约束所有 pattern / module 的承载空间、内边距与高度预算逻辑。

该文档描述的是 widget 级别规则，优先级高于单个 pattern 的局部布局说明。

## Widget 容器颜色硬约束

| 属性 | Token | 实际值 | CSS 变量 | 绑定节点 |
| --- | --- | --- | --- | --- |
| 外层背景 | `BgDefault` | `rgba(255,255,255,0.08)` | `--widget-bg` | `.widget-root` |
| 外层边框 | `LineSubtle` | `rgba(255,255,255,0.08)` | `--widget-border` | `.widget-root` |

- 不得根据背景图、主题图、主色提取结果重新计算 `widget` 容器背景色或边框色
- 禁止将深色实底、毛玻璃、渐变或 `#` 自定义色用于 widget 根容器背景
- 除非上层系统显式传入已确认的容器背景色与边框色覆写值，否则必须严格使用上表固定值

## Widget 内部背景（默认无额外底色）

- **如无特殊要求**，widget **内外均不再叠加其他背景色**；视觉底色仅来自 `.widget-root` 的 `rgba(255,255,255,0.08)`
- widget 内部 module / 信息块 / 子容器背景**默认 `transparent`**，不得另设 `BgSubtle`、`BgElevated`、深色实底、渐变或自定义 `#` 色块
- **仅当**用户明确要求，或所用 Module / Component 规范**明文规定**必须带背景时，才允许在对应节点使用规范指定的 Token；且**不得**替代或改写 widget 根容器背景
- 禁止为「层次区分」默认铺第二层、第三层背景；优先用间距、字重、字号、颜色层级、分割线区分


## Widget 容器布局硬约束

- widget 为统一外层容器
- 所有内容必须在 widget 容器内完成排布，不可突破容器边界
- widget 宽度固定为：`screen width - 16px × 2`
- widget 内容区固定内边距为：
  - `padding-top = 16px`
  - `padding-bottom = 16px`
  - `padding-left = 20px`
  - `padding-right = 20px`
- pattern 与 module 的宽度计算，默认都基于去除左右内边距后的可用内容区宽度
- widget 内所有模块、卡片、内容块都必须完整落在可用内容区宽度内
- 不允许出现内容块超出左右边界后被裁切的情况
- 若模块使用 `width: 100%`，其最终宽度必须计入自身 `padding`、`border`、描边等占位（默认按 `box-sizing: border-box` 理解）

## Widget 容器高度硬约束

- widget 高度由**内部元素排版结果决定**（`padding` + 各 module / 区块高度 + 间距），**不使用 `max-height` 截断**
- 当前 OpenCard 实现固定使用 `L` 档位
- 内部元素全部排列完成后，`.widget-root` **总高度不得超过 `375px`**（含上下内边距，`box-sizing: border-box`）
- 若按当前模块与间距估算会超过 `375px`，必须在排版阶段处理：压缩可选信息 → 删减次要模块 → 收紧间距 / 行数，**不得**依赖 `max-height`、`overflow: hidden` 或重叠硬塞
- `375px` 是**渲染硬上限**，不是模糊建议值；任何文档若只写“控制在 375px 内”但未拆出模块级预算，均视为约束不足

## 当前实现：L 档位

- **`L` 档位下**，在总高度 ≤ `375px` 前提下，widget **内部内容区**应尽量**自适应并撑满 `.widget-root` 的 100% 可用高度**（扣除 padding 后的内容区）
- 内容不足时可在模块间分配剩余间距（如 flex `justify-content` / `gap`）；内容过多时先删减再排版，**不得**超出 `375px`
- 实现建议（**禁止**写 `max-height: 375px`）：
  - `.widget-root { display: flex; flex-direction: column; height: 100%; box-sizing: border-box; }`（父容器有明确高度且 ≤ `375px` 时接满）
  - 内容主区（如 `.widget-body`）`flex: 1; min-height: 0;`，模块在可用高度内纵向分配
  - 交付前校验：`padding-top + padding-bottom + Σ(内部块高度) + Σ(间距) ≤ 375`

规则：
- 若内容超出预算，应通过压缩可选信息、删除次要模块、调整结构表达解决，而不是切换到其他档位

## Overflow Rules

规则：
- 必需信息优先保留
- 可选信息优先删减
- 不可通过无限增高容器解决内容溢出
- **禁止**用 `max-height: 375px` 或 `overflow: hidden` 掩盖超高；应在排版阶段把总高度控在 `375px` 内
- **禁止**用 `overflow: hidden`、遮罩或裁边掩盖横向出界；应在排版阶段把所有内容块宽度控在内容区内
- 不可压缩到破坏组件 / 模块成立条件
- 若在 `L` 档位内仍无法成立，宁可删除可选信息、减少模块，也不要出现任何重叠
- 不允许通过内容重叠、文字遮挡、模块互相覆盖来处理溢出
- 横向放不下时，优先处理顺序为：收紧内部左右间距 → 减少同一行元素数量 → 改为上下排布 → 删除次要元素

## DESIGN.md 预算表达要求

每次生成 `DESIGN.md` 时，必须显式写出：

- 各主要区块 / module 的高度预算（可写精确 px 或密度判断）
- 关键文本的最大行数
- 列表 / 时间轴 / entity 的最大数量
- 超出时的删减顺序

规则：
- 若某区块没有写明行数上限或数量上限，视为该区块预算未闭合
- 若多个区块都依赖“内容自然撑开”但没有删减顺序，视为整体预算未闭合
- AI 应先完成预算，再决定最终 module 数量；而不是先堆满结构，再事后尝试裁切


## Pattern Relationship

规则：
- pattern 负责决定“使用什么内容结构”
- widget layout 负责决定“这些内容如何在固定 `L` 档位内完成排版与预算控制”
- 同一个 pattern 可在固定 `L` 档位中呈现不同信息密度
- pattern 文档中不需要再定义 `S / M / S+S / S+M` 等档位选择逻辑
