# Metrics 指标

## 模块定义
用于展示一个或多个核心数值指标，可附带单位、涨跌幅与趋势提示，帮助用户快速理解当前数值状态。

## 适用场景
- 行情追踪
- 股票 / 金价 / 基金 / 指数展示
- 数据摘要
- 关键指标并列展示

## 信息结构

| variant             | 字段组合                               | 说明         |
| ------------------- | ---------------------------------- | ---------- |
| `single-with-trend` | tag + value + unit + delta-up / delta-down + trend | 单一指标，带趋势图  |
| `single`            | tag + value + unit + delta-up / delta-down         | 单一指标，不带趋势图 |
| `multi`             | metric item × 3                    | 多指标并列      |

规则：
- 单指标分为“带趋势”与“不带趋势”两种
- `trend` 仅出现在 `single-with-trend`
- `multi` 为2-3  个指标并列
- 若需要表达精确图表、坐标轴、时间刻度，不应复用本模块，应改为受约束自定义图表结构

## 字段与样式

| field        | variant                                   | 推荐组件 / 样式                                                             | 规则                       |
| ------------ | ----------------------------------------- | --------------------------------------------------------------------- | ------------------------ |
| `tag`        | `single-with-trend` / `single`            | `Tag`<br>`text`<br>`white`<br>`large`                                 | 位于主数值上方，用于标识指标类别或来源      |
| `value`      | `single-with-trend` / `single`            | `font.numeric` <br> `text.6xl`<br> `font.bold`<br> `TextPrimary`      | 必需；模块主视觉焦点               |
| `unit`       | `single-with-trend` / `single`            | `font.system` <br> `text.sm` <br> `font.regular` <br> `TextTertiary`  | 跟随 `value` 后方；与主数值形成强弱层级 |
| `delta-up`   | `single-with-trend` / `single`<br>`multi` | `font.numeric` <br> `text.sm` <br> `font.bold` <br> `red.950`         | 与主数值同行；用于表达上涨 / 正向变化幅度   |
| `delta-down` | `single-with-trend` / `single`<br>`multi` | `font.numeric` <br> `text.sm` <br> `font.bold` <br> `green.950`       | 与主数值同行；用于表达下跌 / 负向变化幅度   |
| `trend`      | `single-with-trend`                       | `custom sparkline`                                                    | 简化走势提示图；不显示坐标轴、刻度、图例     |
| `label`      | `multi`                                   | `font.system` <br> `text.2xs` <br> `font.regular` <br> `TextTertiary` | 指标名                      |
| `value`      | `multi`                                   | `font.numeric` <br> `text.5xl` <br> `font.bold` <br> `TextPrimary`    | 每个指标项的主值                 |


## 结构

### `single-with-trend`

```text
tag
value + unit + delta-up / delta-down    trend
```

### `single`

```text
tag
value + unit + delta-up / delta-down
```

### `multi`

```text
metric item + metric item + metric item
```

单个 `metric item` 结构：

```text
label
value + delta-up / delta-down
```

规则：
- `single-with-trend` 为左右结构，左侧为数值信息，右侧为趋势图
- `single` 不包含趋势图，占用更紧凑
- `multi` 为横向并列结构，各项视觉层级一致
- 多指标之间不分主次，不应单独放大其中一个指标

## 间距与对齐

| item                          | 规则                                             |
| ----------------------------- | ---------------------------------------------- |
| `single tag-value gap`        | `spacing.xl`                                   |
| `single value-trend relation` | 左侧数值信息块与右侧趋势图横向两端对齐，使用 `space-between`，中间间距不固定 |
| `multi item relation`         | 多指标项在容器内横向并列，使用 `space-between` 分布，项间距不固定      |
| `multi label-value gap`       | `spacing.lg`                                   |
| `multi-alignment`             | 多指标横向并列，对齐一致                                   |
| `trend-style`                 | 简化 sparkline / area，不显示坐标轴、刻度、图例、数据点说明         |

## 使用约束

- 该模块用于表达“指标结果”，不用于承载长段说明文案
- 趋势图只用于补充走势感知，不应用于表达精确图表语义
- 若没有可靠趋势数据，使用 `single`，不要强行补趋势图
- 单个 `multi` 最多承载 `3` 个并列指标
- 若指标总数超过 `3` 个，可使用多个 `multi` 纵向组合，纵向间距 `spacing.3xl`
- 不应在该模块中混入按钮、头像、长描述、列表内容等无关信息

## 相关组件

- `Tag`
- `Fonts`
