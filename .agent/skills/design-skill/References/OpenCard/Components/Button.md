
# Button

## 用途
触发操作 / CTA

## base

```text
inline-flex items-center justify-center whitespace-nowrap
```

规则：
- 内容水平居中、垂直居中
- 宽度随内容变化，不使用固定宽度

## Shapes

| shape | 说明 | Radius |
| --- | --- | --- |
| `square` | 方形按钮 | `large: radius.xl` / `small: radius.sm` |
| `capsule` | 胶囊按钮 | `radius.full` |

## Styles

| style | 说明 | background | border | text | icon |
| --- | --- | --- | --- | --- | --- |
| `primary` | 主按钮，高强调操作 | `neutral.950` | `none` | `TextInversePrimary` | `TextInversePrimary` |
| `tertiary` | 弱化按钮，低一级操作 | `BgDefault` | `LineSubtle` | `TextPrimary` | `TextPrimary` |


## Content Modes

| mode         | 结构             | large         | small     |
| ------------ | -------------- | ------------- | --------- |
| `icon-label` | `icon + label` | supported     | supported |
| `label-only` | `label`        | supported     | supported |
| `icon-only`  | `icon`         | not supported | supported |

## Structure

### icon-label

| structure | 说明 |
| --- | --- |
| `icon` | 必需 |
| `label` | 必需 |

### label-only

| structure | 说明 |
| --- | --- |
| `label` | 必需 |

### icon-only

| structure | 说明 |
| --- | --- |
| `icon` | 必需 |

## Sizes

Font Size 使用 token 名称，其对应 line-height 继承 token 文档定义，不在本组件文档中重复展开。

| size    | Font Size | Font Weight   | Height | Padding X | Padding Y | icon Size | icon-label gap |
| ------- | --------- | ------------- | ------ | --------- | --------- | --------- | -------------- |
| `large` | `text.lg` | `font.medium` | `48px` | `24px`    | `14px`    | `16px`    | `spacing.sm`   |
| `small` | `text.sm` | `font.medium` | `25px` | `12px`    | `4px`     | `16px`    | `spacing.sm`   |


## Icon

| item                                            | 规则                                                           |
| ----------------------------------------------- | ------------------------------------------------------------ |
| `icon size`                                     | 当前节点中统一显示为 `16px`                                            |
| `icon position`                                 | 在 `icon-label` 中位于文字左侧                                       |


## 使用规则

| 场景       | 建议                     |
| -------- | ---------------------- |
| 高优先级 CTA | 使用 `primary`           |
| 低优先级操作   | 使用 `tertiary`          |
| 仅展示图标操作  | 优先使用 `small icon-only` |


补充：
- 默认使用 `square`
- 默认使用 `tertiary` 
- 仅当用户明确要求“更明显 / 更高强调 / 更强 CTA”时，使用 `primary`
- 若 `Module` 文档已明确指定按钮样式，优先遵循 `Module` 文档
- 按钮文案应尽量简短，`small`类型不超过4个字，`large`类型不超过8个字
