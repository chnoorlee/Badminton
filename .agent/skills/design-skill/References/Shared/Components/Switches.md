# Switches

## 用途
用于表达二值开关状态，例如开启 / 关闭。

## base

- 外层容器使用相对定位
- `track` 占满整个容器
- `knob` 使用绝对定位，根据开关状态位于左侧或右侧
- `track` 为圆角胶囊形轨道
- `knob` 为圆形滑块

## Types

| type | 说明 |
| --- | --- |
| `default` | 默认开关 |

## Structure

| structure | 说明 |
| --- | --- |
| `track` | 必需，开关轨道 |
| `knob` | 必需，开关圆形滑块 |

## Variants

| axis       | value        | 说明                     |
| ---------- | ------------ | ---------------------- |
| `checked`  | `on`         | 开启                     |
| `checked`  | `off`        | 关闭                     |
| `disabled` | `no`         | 可操作                    |
| `disabled` | `yes`        | 禁用                     |


## Styles

| state          | Figma 属性                    | track background | knob          | opacity | 说明    |
| -------------- | --------------------------- | ---------------- | ------------- | ------- | ----- |
| `off-default`  | `checked=off, disabled=no`  | `neutral.450`    | `neutral.950` | `1`     | 关闭默认态 |
| `off-disabled` | `checked=off, disabled=yes` | `neutral.450`    | `neutral.950` | `0.34`  | 关闭禁用态 |
| `on-default`   | `checked=on, disabled=no`   | `green.950`      | `neutral.950` | `1`     | 开启默认态 |
| `on-disabled`  | `checked=on, disabled=yes`  | `green.950`      | `neutral.950` | `0.34`  | 开启禁用态 |


## Sizes

| size      | Track Width | Track Height | Track Radius  | Knob Width | Knob Height | Knob Radius   | 说明   |
| --------- | ----------- | ------------ | ------------- | ---------- | ----------- | ------------- | ---- |
| `default` | `43px`      | `26px`       | `radius.full` | `22px`     | `22px`      | `radius.full` | 默认尺寸 |

## Position Rules

| item           | 规则                          |
| -------------- | --------------------------- |
| `off`          | knob 位于左侧，距左侧  `spacing.xs` |
| `on`           | knob 位于右侧，距右侧  `spacing.xs` |
| `knob spacing` | knob 与轨道边缘保持 `spacing.xs`间距 |
spacing.xs = 2px

## Rules

| item          | 规则                     |
| ------------- | ---------------------- |
| `shape`       | 胶囊轨道 + 圆形滑块            |
| `interaction` | 仅表达二值开关，不承载文案          |
| `disabled`    | 通过整体透明度降低表达不可用         |


## Usage Rules

| 场景 | 建议 |
| --- | --- |
| 二值状态切换 | 使用 `Switch` |
| 需要明确开 / 关 | 使用 `Switch` |
| 多选项切换 | 不使用 `Switch` |
| 承载长文本说明 | 不使用 `Switch` |

