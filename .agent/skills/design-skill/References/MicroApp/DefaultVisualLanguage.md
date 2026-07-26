# Default Visual Language

## Purpose

当用户没有明确指定视觉风格时，默认采用现代、克制、内容优先的设计语言。

目标：
- 保持高质量的默认生成效果
- 避免典型 AI 生成页面风格
- 优先保证信息表达，而非视觉装饰

## Overall Style 整体风格

默认采用现代数字产品（Modern Product UI）的设计语言。

应具有以下特征：

- Content First（内容优先，而非装饰优先）
- Clear Hierarchy（层级清晰）
- Whitespace First（留白建立层级，而非依赖 Card）
- Container Last（优先通过排版、留白和分组建立层级，而不是默认增加容器）
- Weak Decoration（弱装饰甚至无装饰）
- Consistent Components（组件统一）
- One Accent Color（使用统一中性色和单一强调色）
- Readability First（优先保证阅读效率）


参考产品（学习其设计原则）：

- Apple（Human Interface Guidelines）—— 克制、层级清晰、留白充足
- Linear —— 信息密度高但结构清晰，弱装饰、强秩序
- Notion —— 内容优先、排版自然、视觉干净
- Airbnb —— 大图内容、留白舒适、阅读节奏优秀
- Arc Browser —— 现代感、界面轻量、细节克制

禁止出现典型AI生成网页的视觉特征：
- 大量渐变、大量蓝紫色渐变
- 为了分组滥用卡片
- 卡片包卡片
- 增加无意义装饰元素
- 每个模块、卡片都有阴影
- 玻璃拟态
- 使用过多颜色、字体或装饰风格
- 为了视觉效果而牺牲信息表达
- 使用多个视觉焦点，导致阅读路径混乱

避免参考以下类型的设计风格：
- 营销 Landing Page（过度 Hero、装饰和视觉冲击）
- AI 网站模板（大量 Card、渐变、阴影、毛玻璃）

## Typography 字体

默认字体应优先引用：
- `References/Shared/Token.md` 中已定义的 `Font Family`、`Font Size`、`Font Weight`

默认原则：
- 优先使用已有字体 token，不自由发明新的字体、字号、字重、行高
- 优先通过标题、正文、辅助信息之间的字阶差建立层级
- 默认以 `font.system` 为主；仅在明确需要更强标题感时，才考虑使用更强调的字体层级
- 保持同一页面内的字体层级数量克制，避免同时混用过多标题样式

不要：
- 为了“更有设计感”随意更换字体家族
- 同一层级文字使用不一致的字号或字重
- 通过夸张字重、超大字号制造伪层级

## Layout 排版布局

页面布局应优先建立清晰的信息流，而不是增加视觉容器。

优先通过：

- Alignment
- Whitespace
- Typography
- Grouping

建立层级。

页面应具有自然的阅读节奏：
例如 标题 → 简介 → tab导航 → 内容 → 操作。

避免所有模块具有相同视觉重量。

布局负责组织信息流；容器选择请遵循 Container Decision。

## Container Decision 容器决策

默认不要先创建卡片容器（Card）

建立信息层级的优先级应为：

Typography
→ Whitespace
→ Alignment
→ Divider
→ Background
→ Card

只有当前几种方式仍无法清晰表达信息层级或操作边界时，才允许增加卡片容器。

自检：

- 去掉这个卡片容器后，信息是否仍然清楚？
- 是否只是为了让页面看起来更“完整”？
- 是否只是为了体现主题感？

如果答案为“是”，默认不要增加容器。


## Card Usage 卡片使用

Card 是最后一种建立层级的手段，而不是默认布局方式。

仅以下情况建议使用 Card：

- 独立可点击对象
- 需要承担操作边界
- 信息需要明显独立于页面主体
- 去掉容器后会明显降低理解效率

除此之外，优先使用 Container Decision 中定义的方法建立层级。


默认不要使用 Card 的情况：

- 页面标题
- 页面说明
- 可通过留白和字号建立层级的文本块
- 单纯的统计数字区
- 搜索框和筛选条
- Section 标题和分组标题
- 只是为了让页面“看起来更丰富”的内容块


不要：

- Card 包 Card
- 每个 Section 都使用 Card
- 为了美观而使用 Card
- 将card当作默认分组手段

自检问题：

- 如果去掉这层 Card，信息是否仍然清楚？
- 如果答案是“是”，默认不要加 Card


## Color Strategy 颜色策略

默认主题：
- Light Theme（浅色主题）
- 若用户未指定主题，页面背景默认使用浅色中性色背景
- 文字默认使用浅底深字语义，优先使用 `TextInversePrimary`、`TextInverseDisabled` 或等价的 `dark.*` 语义色

默认使用：
- 浅色中性色背景
- 单一强调色
- 高可读性的文字颜色
- 题材相关颜色作为局部强调色、插图色或小面积点缀色使用

不要：
- 渐变背景
- 多种强调色混用
- 高饱和颜色
- 大面积装饰色

## Shadow 阴影

默认：
- 无阴影
- 或极弱阴影

不要依赖阴影建立层级。

## Radius 圆角

默认保持统一圆角。
不要同一层级的不同组件使用不同圆角。

## 默认视觉节奏

整体遵循：

标题

↓

内容

↓

CTA

保持自然阅读顺序。

避免过度跳跃。



## Anti-AI Patterns

禁止：

- 卡片套卡片 Card inside Card
- 每一个信息模块都增加卡片 Every Section is Card
- 无意义渐变、蓝紫色渐变
- 每个模块都有阴影
- 所有元素都有圆角
- 为了装饰添加玻璃拟态
- 所有Section都使用不同背景色
- 所有模块高度一样
