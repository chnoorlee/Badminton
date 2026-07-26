# Tag
## 用途
短标签 / 轻量跳转标签

## base

```

inline-flex items-center whitespace-nowrap

```


## Types
| type   | 说明     |
| ------ | ------ |
| `text` | 纯文本标签  |
| `jump` | 带跳转的标签 |

## Structure
### text

| structure | 说明                                         |
| --------- | ------------------------------------------ |
| `icon`    | 可选元素，面性icon，用于辅助表达标签语义，仅在`large` 大尺寸的标签里可用 |
| `label`   | 必需，标签文字                                    |


### jump 
| structure | 说明      |
| --------- | ------- |
| `label`   | 必需，标签文字 |
| `arrow`   | 必需，表明跳转 |


## Styles
| style               | 说明                        | background      | border        | text           |
| ------------------- | ------------------------- | --------------- | ------------- | -------------- |
| `highlight`         | 高亮，强调重点状态、需要强吸引用户注意力的场景使用 | `StatusWarning` | `none`        | `TextPrimary`  |
| `light-yellow`      | 浅黄，用于推荐、轻量强调场景使用          | `yellow.300`    | `none`        | `yellow.950`   |
| `white`             | 白色，普通标记、说明场景使用            | `BgPrimary`     | `none`        | `TextPrimary`  |
| `gray`              | 灰色，低优先级内容                 | `BgPrimary`     | `none`        | `TextTertiary` |
| `outline-highlight` | 黄色描边高亮，用于需要强调但不希望视觉过重的场景  | `none`          | `yellow.950`  | `yellow.950`   |
| `outline-gray`      | 描边灰色，最低优先级内容              | `none`          | `LinePrimary` | `TextTertiary` |



## Sizes
Font Size 使用 token 名称，其对应 line-height 继承 token 文档定义，不在本组件文档中重复展开
### Text

| size     | Font Size  | Font Weight   | Radius      | icon Size       | icon-label spacing | Padding  Y     | Padding X    | Height |
| -------- | ---------- | ------------- | ----------- | --------------- | ------------------ | -------------- | ------------ | ------ |
| `large`  | `text.sm`  | `font.medium` | `radius.sm` | 12px            | `spacing.xs`       | 1.5px          | `spacing.sm` | 20px   |
| `medium` | `text.2xs` | `font.medium` | `radius.xs` | `not supported` | `spacing.none`     | 1px            | `spacing.sm` | 16px   |
| `small`  | `text.2xs` | `font.medium` | `radius.xs` | `not supported` | `spacing.none`     | `spacing.none` | `spacing.sm` | 14px   |

### Jump
| size     | Font Size  | Font Weight   | Radius      | Arrow Size | label-arrow Spacing | Padding  Y     | Padding X    | Height |
| -------- | ---------- | ------------- | ----------- | ---------- | ------------------- | -------------- | ------------ | ------ |
| `large`  | `text.sm`  | `font.medium` | `radius.sm` | 12px       | `spacing.none`      | 1.5px          | `spacing.sm` | 20px   |
| `medium` | `text.2xs` | `font.medium` | `radius.xs` | 12px       | `spacing.none`      | 1px            | `spacing.sm` | 16px   |
| `small`  | `text.2xs` | `font.medium` | `radius.xs` | 8px        | `spacing.none`      | `spacing.none` | `spacing.sm` | 14px   |

 
## 描边规则

- `outline-highlight`：默认使用 `0.5px` border
- `outline-gray`：默认使用 `0.5px` border
- 其余填充型样式：无描边