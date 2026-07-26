# Tab

## 用途
用于同层级内容切换。

## Types

| type | 说明 |
| --- | --- |
| `flat` | 平铺型 tab，选中项通过文字 + 底部短线表达 |
| `tag` | tag 型 tab，选中项通过描边表达 |

## Structure

### flat

| structure | 说明 |
| --- | --- |
| `item` | 必需，单个 tab 选项 |
| `label` | 必需，选项文字 |
| `indicator` | 仅选中态出现，底部短线 |

### tag

| structure | 说明 |
| --- | --- |
| `item` | 必需，单个 tab 选项 |
| `label` | 必需，选项文字 |

## States

| state        | 说明     |
| ------------ | ------ |
| `selected`   | 当前选中项  |
| `unselected` | 未选中项   |


## Styles

### flat

| state | label | indicator | 说明 |
| --- | --- | --- | --- |
| `selected` | `TextPrimary` + `font.medium` + `text.xl` | `neutral.950`, `24px × 3px` | 选中项 |
| `unselected` | `TextTertiary` + `font.regular` + `text.xl` | `none` | 未选中项 |

### tag

| state | background | border | label | 说明 |
| --- | --- | --- | --- | --- |
| `selected` | `BgPrimary` | `neutral.950`, `1px` | `TextPrimary` + `font.medium` + `text.lg` | 选中项 |
| `unselected` | `BgPrimary` | `none` | `TextSecondary` + `font.medium` + `text.lg` | 未选中项 |

## Sizes

| item | 规则 |
| --- | --- |
| `height` | `40px` |
| `flat radius` | `none` |
| `tag radius` | `radius.lg` |
| `tag gap` | `12px` |
| `flat gap` | `0px` |
| `flat label-indicator gap` | `7px` |
| `flat indicator radius` | `TODO` |

## Count Rules

| type   | count       | 单项宽度规则                |
| ------ | ----------- | --------------------- |
| `flat` | `2 / 3 / 4` | 单项等宽平分父容器可用宽度 |
| `tag`  | `2 / 3 / 4` | 先扣除固定 gap，再等宽平分父容器可用宽度 |
| `tag`  | `>4`        | 单项最小宽度 `72px`；超出容器时截断显示并支持横向滑动 |

宽度说明：

- 若用于页面，父容器可用宽度 = 页面内容区宽度
- 若用于 widget，父容器可用宽度 = widget 内容区宽度
- `flat` 不额外扣减 item 间距
- `tag` 需先扣减 item 间固定 `12px` 间距
- 超过 `4` 个选项时，不使用 `flat`，改用可横向滚动的 `tag`

## Layout Rules

| type | 规则 |
| --- | --- |
| `flat` | 宽度跟随父级容器；所有 item 横向排布；选中项底部对齐一条短线 |
| `tag` | 宽度跟随父级容器；所有 item 横向排布；item 之间固定 `12px` 间距；不换行；label 不换行；超过 `4` 项时支持横向滑动 |

## Alignment Rules

| type | 规则 |
| --- | --- |
| `flat` | `selected` 状态下，label 与 indicator 上下间距固定 `7px`；indicator 尺寸 `24px × 3px` |
| `tag` | `item` 固定高度 `40px`；内部内容必须单行垂直居中；默认使用 `display: flex; align-items: center; justify-content: center;` |
| `tag` | `label` 不换行；`line-height` 仅用于文字排版，不用于撑满 item 高度 |
| `tag` | `selected` 与 `unselected` 的 item 高度、上下内边距必须一致；不得因描边或状态切换导致文字上下偏移 |

## Usage Rules

| 场景         | 建议                                            |
| ---------- | --------------------------------------------- |
| 同层级内容切换    | 使用 `Tab`                                      |
| 需要较弱切换表达   | 使用 `flat`                                     |
| 需要更强选中边界   | 使用 `tag`                                      |
| 超过 `4` 个选项 | 不使用 `flat`；使用 `tag`，单项最小宽度 `72px`，截断展示并支持横向滑动 |
| `tag` 文案过长 | 不换行，优先减少文字，最多4个字，超出打点截断展示                     |

规则：

- 禁止出现 `tag` 型 label 视觉上偏上、偏下或基线漂移的情况
- 若文字未自然居中，优先调整 item 对齐方式，不通过增加 `padding-top` / 减少 `padding-bottom` 补救
