
# 0 文档说明

## 0.1 这份文档解决什么问题

本文件定义小程序界面、Feed 异形卡 widget 生成过程中使用的基础设计 Token

## 0.2 AI 使用原则

AI 在生成小程序界面或异形卡 widget 时，必须遵守以下原则：

- 优先使用本文件中定义的 token
- 不得使用未定义的颜色、字号、字重、间距、圆角
- 不得自行扩展新的 token 名称
- 不得把 Primitive Token 直接当作组件规范使用，除非文档明确允许
- 当 `Component` / `Module` 文档中已定义具体映射关系时，优先遵循对应文档
- 当本文件与组件规范发生冲突时，以更具体的组件规范或模块规范为准

## 0.3 使用优先级

AI 在生成时的规范优先级如下：

`Module / Component 具体规则`高于`Token 通用规则`

也就是说：

- 如果 `Token` 只定义了允许使用的字号范围，而 `Component` 明确规定了该组件应使用哪个字号，则以 `Component` 为准
- 如果 `Token` 规定禁止使用未定义颜色，则组件规范中的颜色也必须来自本文件定义范围

## 0.4 目标

这份 Token 文档的目标是：

- 为 AI 提供清晰、稳定、可复用的基础设计变量
- 限制生成结果偏离抖音设计语言
- 为后续 `Component` 和 `Module` 文档提供统一引用基础
- 降低 AI 在视觉实现时的自由发挥空间，减少歧义和样式漂移

---

# 1 Color 颜色
## 1.1 Primitive Colors 原始颜色

### Color Scale Rules
所有 Primitive Color 采用统一强度等级。
950 → 最高强调
900 → 高强调
800 → 中高强调
700 → 中强调
600 → 次强调
500 → 弱强调
400 以下 → 边框、分割线、背景等低视觉权重场景

### Neutral Colors（Dark Theme）
Neutral 为暗色主题下的基础中性色阶。该色阶基于白色（#FFFFFF）构建，通过不同透明度表达内容强调层级。数值越大，强调程度越高。

| Name        | Value                    |
| ----------- | ------------------------ |
| neutral.950 | `rgba(255,255,255,1.00)` |
| neutral.900 | `rgba(255,255,255,0.75)` |
| neutral.800 | `rgba(255,255,255,0.60)` |
| neutral.700 | `rgba(255,255,255,0.50)` |
| neutral.600 | `rgba(255,255,255,0.45)` |
| neutral.500 | `rgba(255,255,255,0.34)` |
| neutral.450 | `rgba(255,255,255,0.20)` |
| neutral.400 | `rgba(255,255,255,0.15)` |
| neutral.300 | `rgba(255,255,255,0.12)` |
| neutral.200 | `rgba(255,255,255,0.08)` |
| neutral.100 | `rgba(255,255,255,0.06)` |
| neutral.050 | `rgba(255,255,255,0.03)` |

### Brand Colors
品牌色用于强调信息、操作行为、状态表达

| Name       | Value                   |
| ---------- | ----------------------- |
| red.950    | `rgba(254,44,85,1.00)`  |
| red.800    | `rgba(254,44,85,0.60)`  |
| red.300    | `rgba(254,44,85,0.12)`  |
| yellow.950 | `rgba(250,206,21,1.00)` |
| yellow.300 | `rgba(250,206,21,0.12)` |
| blue.950   | `rgba(0,135,255,1.00)`  |
| blue.300   | `rgba(0,135,255,0.12)`  |
| green.950  | `rgba(19,193,90,1.00)`  |
| green.300  | `rgba(19,193,90,0.12)`  |

### Inverse Colors

| Name     | Value                 |
| -------- | --------------------- |
| dark.950 | `rgba(22,24,35,1.00)` |
| dark.900 | `rgba(22,24,35,0.75)` |
| dark.800 | `rgba(22,24,35,0.60)` |
| dark.500 | `rgba(22,24,35,0.34)` |


## 1.2 Semantic Colors 语义颜色
Semantic Color Usage Rules：优先使用 Semantic Color。禁止直接使用 Primitive Color。

### Text & Icon 文字色/图标色
用于文字内容、图标。

| Name                | Value       | 典型用法         |
| ------------------- | ----------- | ------------ |
| TextPrimary         | neutral.950 | 标题、强调文字、按钮文字 |
| TextSecondary       | neutral.900 | 正文           |
| TextTertiary        | neutral.800 | 次要正文         |
| TextTertiary2       | neutral.700 | 预留           |
| TextTertiary3       | neutral.600 | 预留           |
| TextQuaternary      | neutral.500 | 装饰性文字、未选中态文字 |
| TextDisabled        | neutral.450 | 置灰态文字        |
| TextInversePrimary  | dark.950    | 纯白色背景上的文字    |
| TextInverseDisabled | dark.500    | 纯白色背景上的置灰态文字 |

### Border 线条色
用于边框与分割线。

| Name        | Value       | 典型用法     |
| ----------- | ----------- | -------- |
| LinePrimary | neutral.500 | 强调边框、分割线 |
| LineDefault | neutral.300 | 默认分割线、边框 |
| LineSubtle  | neutral.200 | 较弱分割线、边框 |



### Background 背景色
用于卡片等面性元素的容器背景。

| Name      | Value       | 实际值 | 典型用法   |
| --------- | ----------- | ------ | ------ |
| BgPrimary | neutral.400 | `rgba(255,255,255,0.15)` | 强背景色（仅内部组件 / 模块） |
| BgDefault | neutral.200 | `rgba(255,255,255,0.08)` | 默认背景色 |
| BgSubtle  | neutral.100 | `rgba(255,255,255,0.06)` | 弱背景色（仅内部组件 / 模块） |

> OpenCard 的 widget 根容器背景规则见 `References/OpenCard/Widget Layout.md → Widget 容器颜色硬约束`。



### Status 状态色
用于状态表达。

| Name          | Value      | 典型用法  |
| ------------- | ---------- | ----- |
| StatusWarning | yellow.950 | 警醒    |
| StatusSuccess | green.950  | 成功    |
| StatusInfo    | blue.950   | 提示    |
| StatusError   | red.950    | 错误、失败 |



# 2.  Typography 排版
## 2.1 Font Family 字体栈
Rules：默认使用系统字体，不引入 WebFont。
常见约定：
- 正文、描述、标签、按钮等常规内容 → System Font
- 数据、指标、金额、百分比等数字信息 → DIN Alternate
- 特殊标题、强调文字、装饰性文字 → DouYin Sans

| Name           | Font Family   | Usage     |
| -------------- | ------------- | --------- |
| `font.system`  | System Font   | 默认字体      |
| `font.numeric` | DIN Alternate | 数据、指标、数字  |
| `font.brand`   | DouYin Sans   | 特殊标题、强调文字 |

System Font
- iOS：PingFang SC
- Android：系统默认厂商字体
说明：
- 根据运行平台自动选择系统字体
- 禁止引入 WebFont

## 2.2 Font Size & Line Height 字号 / 行高
Rules：优先使用已定义 Token。禁止使用未定义字号。
常见约定：
- 正文 → text.lg (14px)
- 辅助信息 →  text.sm ~ text.md
- 标题 → text.2xl ~ text.3xl
- Hero 标题 → text.4xl ~ text.5xl

| Name       | Font Size | Line Height |
| ---------- | --------- | ----------- |
| `text.2xs` | 10px      | 14px        |
| `text.xs`  | 11px      | 15px        |
| `text.sm`  | 12px      | 17px        |
| `text.md`  | 13px      | 18px        |
| `text.lg`  | 14px      | 20px        |
| `text.xl`  | 15px      | 21px        |
| `text.2xl` | 16px      | 22px        |
| `text.3xl` | 17px      | 24px        |
| `text.4xl` | 20px      | 28px        |
| `text.5xl` | 24px      | 34px        |
| `text.6xl` | 32px      | 45px        |
| `text.7xl` | 40px      | 56px        |

## 2.3 Font Weight 字重
Rules：优先使用已定义 Token。禁止使用未定义字重。
常见约定：
- 正文 → font.regular (font weight = 400)
- 标题 → font.medium(font weight = 500)
- Hero 标题 → font.semibold(font weight = 600)

| Name            | Value | 典型用法    |
| --------------- | ----- | ------- |
| `font.regular`  | 400   | 正文      |
| `font.medium`   | 500   | 标题、强调正文 |
| `font.semibold` | 600   | 特殊标题    |
| `font.bold`     | 700   | 预留      |



# 3. Spacing 间距
Spacing Rules：优先使用已定义 Token。禁止使用未定义间距值。
常见约定：
- 标题正文间距 → spacing.lg (8px)
- 内容模块间距 → spacing.2xl (16px)
- 具体以各组件规范为准


| Name           | Value |
| -------------- | ----- |
| `spacing.none` | 0px   |
| `spacing.xs`   | 2px   |
| `spacing.sm`   | 4px   |
| `spacing.md`   | 6px   |
| `spacing.lg`   | 8px   |
| `spacing.xl`   | 12px  |
| `spacing.2xl`  | 16px  |
| `spacing.3xl`  | 20px  |
| `spacing.4xl`  | 24px  |


# 4. Radius 圆角
Radius Rules：优先使用已定义 Token。禁止使用未定义圆角值。
常见约定：
- Card → radius.lg
- Button → radius.xl
- Avatar → radius.full
- 具体以各组件规范为准

| Name          | Value | Description |
| ------------- | ----- | ----------- |
| `radius.none` | 0px   | 无圆角         |
| `radius.xs`   | 2px   | 极小圆角        |
| `radius.sm`   | 4px   | 小圆角         |
| `radius.md`   | 6px   | 中小圆角        |
| `radius.lg`   | 8px   | 默认圆角        |
| `radius.xl`   | 12px  | 大圆角         |
| `radius.2xl`  | 16px  | 超大圆角        |
| `radius.full` | 999px | 圆形、胶囊       |

