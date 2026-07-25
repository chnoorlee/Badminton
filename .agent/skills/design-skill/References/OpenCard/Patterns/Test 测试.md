# Test Pattern

## Definition

用于表达测试、答题、选择题等需要用户完成单题作答的页面 Pattern。

页面围绕「阅读题目 → 浏览选项 → 完成选择」构建，通过固定的底部交互区和自适应内容区，保证首屏完整展示、稳定交互及良好的空间利用率。

## 适用场景

- 性格测试
- 心理测评
- 趣味测试
- 知识问答
- 能力测试
- 图片选择题
- 情景判断题
- 多题问卷
- 多步骤测试

---

## Supported Modules

|Module|Required|
|---|---|
|Header|Optional|
|Question|Required|
|OptionButton|Required|
|Remark|Optional|
|QuestionNavigation|Optional|

默认组合：

```
Header（Optional）

↓

Question

↓

OptionButton

↓

Remark（Optional）

↓

QuestionNavigation（Optional）
```

---

### Pattern Priorities

页面布局始终遵循以下优先级：

1. 首屏完整展示（Complete First-screen Presentation）
2. 底部交互区固定（Bottom Anchored Interaction）
3. 保持唯一 Primary Visual
4. 保持文本可读性（Readable Typography）
5. 提高空间利用率（Efficient Space Utilization）
6. 保持视觉平衡（Visual Balance）
7. 保持页面一致性（Consistency）

---

## Layout Rules

### Layout Areas

页面划分为两个布局区域：

|Area|Modules|
|---|---|
|Adaptive Area|Header（Optional）、Question|
|Bottom Interaction Area|OptionButton、Remark（Optional）、QuestionNavigation（Optional）|

#### Adaptive Area

Adaptive Area 承载页面主要内容，并根据内容高度自适应布局。

**Must**

- Adaptive Area 应自页面顶部安全区域开始布局。
- 当存在 `Header` 时，`Header` 应作为 Adaptive Area 的起始内容。
- Adaptive Area 内各模块应按照定义的阅读顺序依次排列。
- 不得通过增加 `Header` 上方留白调整页面整体高度。
- 不得整体垂直居中 Adaptive Area。

**Should**

- 页面剩余空间应优先分配给 `Question`，而不是增加 `Header` 上方留白。
- 当 `Question` 内容较少时，可在 Adaptive Area 内适当调整 `Question` 的垂直位置，以保持页面视觉平衡，但不得影响 `Header` 的顶部定位。

---

### Bottom Interaction Area

Bottom Interaction Area 是页面唯一的固定交互区域。

**Must**

- Bottom Interaction Area 必须固定于页面底部。
- Bottom Interaction Area 与页面底部必须保持 **16px** 安全距离。
- Bottom Interaction Area 不参与页面剩余空间分配，其位置不得因 Adaptive Area 内容变化而发生偏移。
- 页面不得通过增加 Bottom Interaction Area 下方留白适配内容。
- 当不存在 `Remark` 与 `QuestionNavigation` 时，`OptionButton` 直接作为 Bottom Interaction Area。
- Bottom Interaction Area 仅允许包含：
    - `OptionButton`
    - `Remark`（Optional）
    - `QuestionNavigation`（Optional）
- 不得新增任何未定义模块或装饰元素，包括但不限于：
    - `Divider`
    - `Separator`
    - `Toolbar`
    - `Footer`
    - `Container`
    - Background Block
    - Shadow
- 模块之间仅允许使用规范定义的间距建立层级关系，不使用分割线、背景块或其他装饰性元素。

**Should**

- 页面剩余空间应优先分配给 Adaptive Area。
- 当 Adaptive Area 内容较少时，应调整 Question 在 Adaptive Area 内的位置保持视觉平衡，而不是移动 Bottom Interaction Area。

**May**

- 当 Adaptive Area 存在较大留白时，可适当调整 Question 的垂直位置，但不得影响 Bottom Interaction Area 的固定布局。
---

### Module Spacing

- Header → Question：16px
- Question → Bottom Interaction Area：16px
- OptionButton → Remark：8px
- Remark → QuestionNavigation：8px

---

### Safe Area

**Must**

- 页面左右安全边距：16px。
- 页面底部安全边距：16px。
- 页面整体不得超过首屏。
- 页面内容不得发生重叠。
- 文本不得超出所属模块边界。
- 文本不得被其他模块遮挡。
- 所有模块均应保持完整显示，不得超出页面安全区域。

---

## Adaptive Rules

### Content Density

根据页面内容密度动态调整布局，在保证首屏完整展示的前提下，提高页面空间利用率。

**Should**

内容较少时：

- 提高页面内容占比。
- 优先放大 Primary Visual。
- 当仍存在较大留白时，可调整 Question 在 Adaptive Area 内的位置，使页面保持视觉平衡。

内容较多时：

- 优先保证首屏完整展示。
- 优先调整图片尺寸及页面留白。
- 保持文本自然换行及良好的阅读体验。

页面布局调整应遵循以下优先级：

1. 调整图片尺寸。
2. 调整页面留白。
3. 调整 Question 在 Adaptive Area 内的位置。

**Must**

- 自适应布局不得降低文本可读性。
- 不得通过缩小字号、压缩行高、压缩字符间距或压缩段落间距适配页面。
- 不得因布局调整导致文字重叠、文字拥挤或阅读困难。
- 不得通过压缩文本布局换取更多页面空间。

---

### Image Strategy

当页面使用图片选项时，页面视觉重心默认由 `OptionButton` 承担。

**Must**

- 当 `OptionButton` 使用图片选项时，默认承担页面 Primary Visual。
- 页面仅允许存在一个 Primary Visual。
- 图片尺寸调整不得影响文本可读性。
- 图片尺寸调整不得影响图片主体完整展示。 

**Should**

- 页面应优先分配可用空间给图片选项。
- Question 应压缩至满足内容展示即可。
- 页面应优先扩大图片展示面积，而不是增加 Question 区域留白。
- 页面空间不足时，应优先调整图片尺寸，而不是压缩文本布局。

**May**

- 当 Adaptive Area 存在较大留白时，可调整 Question 在 Adaptive Area 内的位置，以保持整体视觉平衡。

#### Image Selection Priority

图片布局及比例应按照以下优先级进行选择：

1. 当图片选项仅有 **2 个** 时，优先采用 **3:4** 图片比例，以建立更强的 Primary Visual。
2. 当图片选项为 **3–4 个** 时，默认采用 **1:1** 图片比例。
3. 当页面内容较多或需要保证首屏完整展示时，优先采用 **4:3** 图片比例。
4. 若页面仍存在较大留白，应优先在允许范围内增大图片尺寸。
5. 若增大图片尺寸后仍存在较大留白，则优先采用 **Image Card** 布局，提高页面内容占比。
6. 所有调整均不得影响首屏完整展示及 Bottom Interaction Area 的固定布局。

---

### Space Utilization

页面出现较大留白时，按以下顺序调整：

1. 放大 Primary Visual。
2. 优化图片布局（Image / Image Card）。
3. 调整 Question 在 Adaptive Area 内的位置，使内容保持视觉居中。

---

## Module Rules

### Header（Optional）

- 位于页面顶部。
- 用于表达测试主题或补充说明。
- 页面空间不足时可省略。

---

### Question

- 页面主体内容。 
- 每页仅允许一个。 
- 位于 Adaptive Area。 
- 用于表达测试题目、说明或补充信息。
- 支持 Text Question 与 Image Question。
- 当 OptionButton 使用大尺寸图片承担 Primary Visual 时，Question 优先采用纯文本或轻量视觉样式。

---

### OptionButton（Required）

- 页面唯一必需交互模块。 
- 位于 Bottom Interaction Area。 
- 支持 2–4 个选项。 
- 按钮组横向撑满页面，左右保留 16px 安全距离。 
- 按钮之间水平、垂直间距均为 8px。

---

### Remark（Optional）

- 位于 OptionButton 下方
- 最多展示一行。
- 用于展示补充说明。
- 页面空间不足时可省略。

---

### QuestionNavigation（Optional）

用于在多个测试题之间进行切换，并展示当前答题进度。

**Must**

- 位于 `Bottom Interaction Area`。
- 位于 `Remark` 下方；若不存在 `Remark`，则位于 `OptionButton` 下方。
- 中间显示当前题号及总题数（如 `2/5`）。

**Should**

- 多题测试默认使用 `QuestionNavigation`。
- 单题测试默认省略 `QuestionNavigation`。
- 第一题隐藏上一题按钮。
- 最后一题将下一题按钮替换为完成按钮。

**May**

- 可根据业务场景调整按钮文案，但应保持上一题 / 下一题的导航语义。

---

## Variant Rules

Variant Rules 定义各模块支持的展示形式（Variant）及图片在页面中的视觉角色（Image Role）。

页面应根据内容特点、页面空间及 Adaptive Rules 选择合适的 Variant，并确保页面始终保持唯一的 Primary Visual。

---

### Image Role

页面中的图片分为 **Primary Visual** 与 **Secondary Visual** 两种视觉角色。

#### Primary Visual

Primary Visual 是页面唯一的主要视觉焦点。

可由以下模块承担：

- `Question`
- `OptionButton`

**Must**

- 同一页面仅允许存在一个 Primary Visual。
- Primary Visual 应具有页面最高的视觉权重。
- Primary Visual 的尺寸及展示方式由 Adaptive Rules 决定。

#### Secondary Visual

Secondary Visual 用于辅助理解内容，不承担页面主要视觉表达。

包括但不限于：

- Avatar
- Logo
- Icon
- Emoji
- 小尺寸插图
- 装饰性图片

**Must**

- Secondary Visual 可与 Primary Visual 同时出现。
- Secondary Visual 不参与页面主视觉建立。
- 当页面存在 Primary Visual 时，Secondary Visual 应仅作为辅助元素，其展示尺寸应明显小于 Primary Visual，不得形成第二视觉焦点。
- Secondary Visual 不应占据 Adaptive Area 的主要空间。

---

### Question Variants

**Must**

- 每页仅允许一个 `Question`。
- `Question` 仅用于展示当前题目内容。
- `Question` 支持以下展示形式：
    - `Text Question`
    - `Text + Secondary Visual`
    - `Image Question`
- `Question` 不得自动拆分为多个未定义的子模块。

**Should Not**

除上述展示形式外，不应新增任何未定义元素，包括但不限于：

- Subtitle
- Section Title
- Caption
- Label
- Tag
- Badge
- Divider
- Description Block
- Additional Text Block
- Decorative Container

题目内容应直接使用 `Question` 展示，不应为了增强层级而新增额外标题、标签或说明区域。

#### Layout Strategy

Question 的图文布局应根据内容密度、图片角色及页面空间选择合适的布局方式。

**Should**

优先采用纵向布局（图片在上、文字在下）：

- Question 文本较少（通常为 1–3 行）。
- 图片承担 Primary Visual。
- 图片为主要信息表达。
- 页面存在较大留白，需要提高图片占比。
- `OptionButton` 使用文本选项。

可采用横向布局（左图右文）：

- 图片承担 Secondary Visual（如 Avatar、Logo、Icon）。
- Question 文本较长（通常超过 3 行）。
- 横向布局能够减少页面高度占用，同时保持良好的阅读体验。

**Should Not**

以下情况不建议使用左图右文：

- Question 文本仅有 1–2 行。
- 图片尺寸明显大于文本内容。
- 页面存在较大留白。
- 图片承担 Primary Visual。

**Must**

- 布局选择应保持视觉平衡。
- 不得因使用横向布局导致页面出现较大留白或内容比例失衡。

**Layout Preference** 

当存在多个可选布局时，应优先选择能够： 
- 保持视觉平衡； 
- 提高页面空间利用率； 
- 保证良好阅读体验； 

的布局方案。

#### Alignment

当 `Question` 采用纵向布局（图片在上、文字在下）时，应分别控制模块对齐方式与文本对齐方式。

**Must**

- 图片与文字作为一个整体内容块，在 `Question` 区域内水平居中。
- 图片水平居中显示。
- 文字内容位于图片下方。
- 文字内容保持左对齐，不得使用居中对齐。
- 多行文字各行左边缘保持一致。

**Should**

- 图片与文字之间保持适当间距，形成连续的阅读顺序。
- 当文字较短时，保持整体内容块居中，而不是将文字居中显示。
- 当文字换行为多行时，应保持稳定的左对齐阅读体验。

**May**

- 当采用横向布局（左图右文）时，图片与文字可采用顶部对齐或垂直居中对齐，但文字内容仍应保持左对齐。

---

#### Image Display

当 `Question` 使用 `Image Question` 或包含图片时，应优先保证图片信息完整展示。

**Must**

- 图片主体应完整可见，不得裁切主体内容。
- 图片不得发生拉伸或变形。
- 图片中的主要信息应完整可读。
- 图片展示应优先保证内容完整，而非填满容器。

**Should**

- 默认采用完整展示（Contain）的图片适配方式。
- 当图片比例与容器比例不一致时，应优先调整图片尺寸，而不是裁切图片内容。
- 页面空间不足时，应优先缩小图片尺寸，而不是裁切图片主体。
- `Question Image` 以信息表达为目标，应优先保证图片完整性。

**May**

- 当图片仅作为 `Secondary Visual` 时，可适当裁切非主体区域，但不得影响主体识别。

---

当 `OptionButton` 使用 `Image Option` 或 `Image Card` 作为页面 `Primary Visual` 时，`Question` 不应使用 `Image Question`，应采用：

- `Text Question`
- `Text + Secondary Visual`

---

### Option Variants

支持以下展示形式：

- Text Option
- Image Option（Primary Visual）
- Image Card（Primary Visual）

**Should**
- 纯文本页面优先使用 Text Option。 
- 图片文案较长时优先采用 Image Card。 
- 当页面仅有两个图片选项且仍存在较大留白时，可优先采用 Image Card，以提高页面空间利用率。

### Text Option

适用于纯文本选项。

**Should**

- 当页面空间充足时，优先采用单列布局，减少页面留白，以提供更好的阅读体验。
- 当选项文案较长时，优先采用单列布局，保证文案在一行内展示完，以提供更好的阅读体验。
- 当页面空间不足，需要压缩页面高度以保证首屏完整展示时，可采用双列布局。
- 双列布局应保证所有选项具有一致且良好的阅读体验。

**Should Not**

以下情况不建议采用双列布局：

- 双列布局导致文案阅读区域过窄。
- 双列布局导致按钮高度差异明显。
- 双列布局影响文案完整展示或阅读体验。
- 双列布局影响页面整体视觉平衡。
- 双列布局导致按钮文案无法在一行内展示完整。

**Must**

- 选项文案应完整展示。
- 不得因布局导致文字重叠、截断或阅读困难。
- 当双列布局无法保证文案完整展示或良好的阅读体验时，应自动切换为单列布局。

**Layout Preference**

Text Option 的布局选择应遵循以下优先级：

1. 保证首屏完整展示。
2. 保证文案完整展示。
3. 保证良好的阅读体验。
4. 选项文案较长时优先采用单列布局。
5. 页面空间充足时优先采用单列布局；Adaptive Area 内容较多，需压缩页面高度以保证首屏完整展示，此时优先采用双列布局。

---

### Image Aspect Ratio

支持以下图片比例：

- 3:4
- 1:1
- 4:3
#### Selection Priority 

图片比例应按以下顺序选择： 

**Should** 
1. 两个图片选项 → 优先 3:4。 
2. 三至四个图片选项 → 默认 1:1。 
3. 页面内容较多 → 优先 4:3。 
4. 页面仍存在较大留白 → 优先增大图片尺寸。 
5. 增大图片后仍存在较大留白 → 优先采用 Image Card。 

---
#### 3:4

适用场景：

- 图片选项仅有 2 个。
- 页面内容较少，需要建立更强的 Primary Visual。

**Must**

- 当页面同时使用 **4 个 3:4 图片选项** 时，不使用 `Header`，优先保证图片展示空间。
- `Question` 优先采用 `Text Question` 或 `Text + Secondary Visual`。
- 使用 `Image Card` 时最多展示两个选项。
- 页面整体不得超过首屏。

#### 1:1

适用场景：

- 图片选项为 3–4 个。
- 通用图片测试页面。

#### 4:3

适用场景：

- 页面内容较多。
- 图片包含更多横向信息。
-  优先保证首屏完整展示。

---

## Constraints

**Must**

- 页面仅允许使用 `Supported Modules` 中定义的模块。
- 不得新增未定义模块、布局容器或装饰元素。
- 每页仅允许一个 `Question`。
- 每页仅允许一个 `OptionButton`。
- 选项数量为 2–4 个。
- 页面仅允许一个 Primary Visual。
- 页面整体不得超过首屏。
- 页面内容不得发生重叠。
- 图片高度不得超过模块定义的最大高度。
- 图片比例仅支持 3:4、1:1、4:3。
- 文本应保持良好的可读性。
- 不得通过压缩文字排版适配页面。
- 不得因布局调整导致文字重叠、文字遮挡或阅读困难。
- 所有布局均应遵循 Pattern Priorities。