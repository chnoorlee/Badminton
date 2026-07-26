# Trend 趋势

## 定义
用于表达“一个数据正在如何变化，以及为什么会这样变化”的趋势解读型 pattern。

核心是先给出当前指标结果，再用 AI 解释变化原因，并补充相关内容作为背景或证据。

## 适用场景
- 实时黄金价格
- 股票价格走势
- 基金净值变化
- 指数涨跌
- 其他需要表达“数据变化 + 原因解读”的场景

## Pattern 目标
- 向用户展示一个核心指标的当前结果
- 解释该指标为何上涨、下跌或波动
- 补充相关内容，帮助用户快速理解趋势背景

## 默认模块组合

```text
Header → Metrics → AI Analysis → Content Entity × 2
```

规则：
- `Header 标题组` 默认使用 `title + subtitle`
- `Metrics 指标` 为默认必需模块，默认使用 `single`，不带趋势图
- `AI Analysis AI分析` 用于解释变化原因或总结当前趋势
- `Content Entity 内容实体` 默认展示 `2` 个，用于补充相关新闻、事件、内容线索
- `Button` 不属于默认骨架
- `Comparison` 不属于该 pattern
- `Vote block` 不属于该 pattern

## 默认内容顺序

```text
Header → Metrics → AI Analysis → Content Entity × 2
```


## 内容承载规则

| 信息类型 | 默认模块 |
| --- | --- |
| 核心指标 | `Metrics 指标` |
| 趋势解释 | `AI Analysis AI分析` |
| 背景内容 / 原因线索 / 相关新闻 | `Content Entity 内容实体` |

规则：
- `Content Entity` 在该 pattern 中承载的是“趋势相关内容”，不是推荐列表
- 若相关内容明显属于内容表达，使用 `Content Entity`
- 默认展示 `2` 个 `Content Entity`
- 若没有足够相关内容，可只使用 `Header + Metrics + AI Analysis`

## 使用约束

- 该 pattern 用于“趋势解读”，不用于“推荐对象”或“发起投票”
- 当前默认不是精确图表卡，不承载坐标轴、时间刻度、K线、复杂折线图等严谨图表语义
- 若需要表达精确时间序列图表，应改为受约束自定义图表结构
- 趋势图不是默认必需项；只有当需要补充走势感知时，才将 `Metrics` 切换为 `single-with-trend`
- 不得为了“补齐结构”自动新增底部 CTA / 按钮

## 不适用场景

- 帮用户从多个对象中做推荐选择
- 邀请用户站队、预测或投票
- 需要做两个对象的正面对比
- 以精确图表分析为核心的金融图表场景
