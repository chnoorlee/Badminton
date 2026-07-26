# Vote block 投票按钮组

## 模块定义
用于承载一组投票选项，引导用户从给出的候选项中选择一个进行投票。

## 适用场景
- 球队站队
- 商品二选一 / 多选一偏好投票
- 观点投票
- 倾向选择
- 用户态度表达

## 信息结构

### 必需字段
- 投票选项

### 可选字段
- 选项图片
- 选项尾部箭头 icon

规则：
- 选项数量不能少于 `2`
- 选项数量不能多于 `5`
- 每个选项都应是单独可点击项
- 选项文案必须可独立表达，不依赖上下文才能理解

## 推荐组件使用

| 角色   | 推荐组件 / 样式     | 说明           |
| ---- | ------------- | ------------ |
| 选项容器 | 整行可点击投票项容器    | 当前稿中为整行可点击块  |
| 选项图片 | `Avatars`     | 复杂样式下使用      |
| 选项文案 | `font.system` | 根据选项数量切换字号   |
| 尾部箭头 | `icon`        | 复杂样式下使用，位于右侧 |

## 布局结构

```text
option 1
option 2
...
option N
```

规则：
- 所有选项纵向排列
- 选项之间等距堆叠
- 每个选项占满模块宽度
- 选项容器宽度 = `content width`

## 样式变体


| style | 结构 | 说明 |
| --- | --- | --- |
| `complex` | `avatar + label + arrow` | 默认样式，用于待投票对象存在图片资源的场景 |
| `lightweight` | `label-only` | 轻量样式，仅在待投票对象没有图片资源时使用 |

规则：
- 若用户没有特殊指明，默认使用 `complex`
- 待投票对象没有可用图片资源时，使用 `lightweight`

## 选项数量档位

| count tier | 适用数量 | option height | avatar size | text size | arrow size |
| --- | --- | --- | --- | --- | --- |
| `two-options` | `2` | `48px` | `20px` | `text.lg` | `16px` |
| `multi-options` | `3-5` | `41px` | `16px` | `text.sm` | `16px` |

规则：
- 当选项数为 `2` 时，使用 `two-options`
- 当选项数为 `3-5` 时，使用 `multi-options`
- `two-options` 选项之间上下间距为 `spacing.2xl`
- `multi-options` 选项之间上下间距为`spacing.xl`

## 组合变体

| variant | style | count tier | 说明 |
| --- | --- | --- | --- |
| `complex-two` | `complex` | `two-options` | 默认双选投票样式 |
| `lightweight-two` | `lightweight` | `two-options` | 双选轻量样式 |
| `complex-multi` | `complex` | `multi-options` | 3-5 个选项的默认样式 |
| `lightweight-multi` | `lightweight` | `multi-options` | 3-5 个选项的轻量样式 |

## 布局规则

| item                         | 规则              |
| ---------------------------- | --------------- |
| `option-width`               | `content width` |
| `option-radius`              | `radius.xl`     |
| `option-background`          | `BgDefault`     |
| `option-border`              | `LineSubtle`    |
| `option-padding-left`        | `16px`          |
| `option-padding-right`       | `12px`          |
| `avatar-label-gap`           | `12px`          |
| `two-options vertical gap`   | `16px`          |
| `multi-options vertical gap` | `12px`          |

## Icon / Avatar 规则

| item | 规则 |
| --- | --- |
| `complex avatar` | 使用 `Avatars` |
| `complex arrow` | 使用右箭头 icon，位于选项最右侧 |
| `arrow icon size` | `16px` |
| `arrow asset` | `Assets/icon/lineararrow_outlined.svg` |
| `lightweight avatar` | 不展示 |
| `lightweight arrow` | 不展示 |

## 使用约束

- 该模块用于“多选一”投票，不适用于多选并存
- 同一组投票选项必须使用统一样式，不应混用 `complex` 与 `lightweight`
- 同一组投票选项必须使用同一数量档位的视觉规格
- 选项文案应尽量简短，避免超过单行，若超长则单行截断

## 字段规则

### 投票选项列表
- 必需
- 每个选项都应是独立点击目标

### 选项图片
- 可选
- 仅在 `complex` 中出现
- 当选项数为 `2` 时使用 `20px`
- 当选项数为 `3-5` 时使用 `16px`
- 使用真实对象图像

### 选项文案
- 必需
- `complex` 类型中与头像一同居左对齐
- `lightweight` 类型中居中对齐
- `two-options` 使用 `text.lg`
- `multi-options` 使用 `text.sm`
- 默认单行展示

### 尾部箭头
- 可选
- 仅在 `complex` 中出现
- 位于选项右侧
- 尺寸 `16px`
- 使用 `Assets/icon/lineararrow_outlined.svg`
