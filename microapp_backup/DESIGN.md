
# DESIGN.md · 羽球懂你卡片

## OpenCard Design 异形卡设计规范

### 卡片目标

- **卡片任务**：在抖音信息流中展示个性化羽毛球推荐卡片，引导用户点击进入小程序
- **核心输出**：根据用户偏好展示最相关的卡片类型（选购/赛事/约球/教学），含标题、关键指标、标签和 CTA

### Widget Layout

- **OpenCard 档位**：`L`（当前唯一支持）
- **容器宽度**：`screen width - 16px × 2`
- **容器内边距**：`padding-top = 16px`、`padding-bottom = 16px`、`padding-left = 20px`、`padding-right = 20px`
- **容器高度**：由内部元素排版决定；排版完成后总高度 ≤ `375px`（含内边距）

### 高度预算拆分

| 区块 / 模块 | 预估高度 | 最大行数 / 数量 | 超出时处理 |
| --- | --- | --- | --- |
| 卡片标签（type badge） | 24px | 1 行 | 压缩字号 |
| 标题区（hook title） | 60px | 1 行 | 省略号截断 |
| 指标区（metric） | 48px | 1 行 | 省略号截断 |
| 标签区（chips） | 32px | 3 个标签 | 减少标签数 |
| CTA 按钮 | 44px | 1 个 | 保留 |
| 间距合计 | 32px | — | 收紧 |
| **总高核对** | `16 + 24 + 8 + 60 + 8 + 48 + 12 + 32 + 16 + 44 + 16 = 284px` ≤ 375px ✅ |

### Widget 容器颜色（硬约束）

| 属性 | Token | 实际值 | CSS 变量 | 应用节点 |
| --- | --- | --- | --- | --- |
| 外层背景 | BgDefault | `rgba(255,255,255,0.08)` | `--widget-bg` | `.widget-root` |
| 外层边框 | LineSubtle | `rgba(255,255,255,0.08)` | `--widget-border` | `.widget-root` |

### 信息架构

- **Pattern**：Recommendation（推荐）
- **对象类型**：card-item（羽毛球卡片）
- **信息层级**：
  1. 卡片类型标签（选购/赛事/约球/教学）
  2. 标题区（hook title）
  3. 指标区（关键数字）
  4. 标签区（chips）
  5. CTA 按钮
- **必显信息**：卡片类型、标题、指标、CTA
- **可降级信息**：标签区

### 模块组合

1. 卡片类型标签（type badge）
2. 标题区（hook title）
3. 指标区（metric）
4. 标签区（chips）
5. CTA 按钮

### 字段规范

| 区块 / 模块 | 字段 | 内容要求 | 行数 / 数量上限 | 说明 |
| --- | --- | --- | --- | --- |
| type badge | cardType | 选购/赛事/约球/教学 | 1 行 | 红色标签 |
| title | hook.title | 卡片标题 | 1 行 | 粗体，大号 |
| metric | hook.metric | 关键指标 | 1 行 | 红色，超大号 |
| chips | preview.chips | 标签列表 | 3 个 | 圆角标签 |
| CTA | — | 进小程序看详情 | 1 个按钮 | 红色按钮 |

### 视觉 Token 引用

#### 颜色

| 用途 | Token / 规则 |
| --- | --- |
| 标题文字 | white |
| 正文文字 | rgba(255,255,255,0.7) |
| 辅助信息 | rgba(255,255,255,0.5) |
| 强调色 | #FF2D2D（红色） |
| widget 背景 | rgba(255,255,255,0.08) |

#### 字体

| 用途 | Token / 规则 |
| --- | --- |
| 主标题 | 20px / 700 / italic |
| 指标数字 | 36px / 900 / italic |
| 标签文字 | 11px / 700 |
| 按钮文字 | 14px / 800 |

#### 间距与圆角

| 用途 | Token / 规则 |
| --- | --- |
| 模块间距 | 8px ~ 12px |
| 卡片圆角 | 16px |
| 标签圆角 | 9999px（全圆） |
| 按钮圆角 | 12px |

### 降级规则

- **第一优先保留**：标题、指标、CTA
- **可压缩信息**：标签区
- **可删除信息 / 区块**：标签区
- **模块删减顺序**：chips → 收紧间距
- **高度不够时处理顺序**：
  1. 删除标签区
  2. 收紧内边距
  3. 缩小指标字号

### CSS / 实现映射

- **背景色**：`.widget-root` { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.08); }
- **高度**：`.widget-root { height: 100%; display: flex; flex-direction: column; box-sizing: border-box; }`；内容主区 `flex: 1; min-height: 0;`
- **左侧红色能量条**：绝对定位，`width: 5px; height: 100%; background: #FF2D2D;`
- **需要实现的语义区块**：header（type badge + title + metric）、body（chips）、footer（CTA）
- **实现限制**：纯 CSS，无 Tailwind，无 `@media`，无纵向滚动

## TODO

- 动态根据用户偏好切换卡片类型（需接入用户画像）
- 背景图支持（CardBackgroundUrl）
