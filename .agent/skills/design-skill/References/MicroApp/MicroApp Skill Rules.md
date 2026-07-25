# MicroApp Skill Rules

## 定义

用于定义 `MicroApp` 生成时的专属决策规则。

这份文档只在当前任务涉及 `MicroApp` 时读取。

## 适用范围

适用于：

- `MicroApp only`
- `both` 中的 `MicroApp` 部分

不适用于：

- `OpenCard` widget 设计
- `Shared` token / component / module 的通用定义

## 决策顺序

生成 `MicroApp Design` 时，按以下顺序决策：

1. 理解用户意图与页面任务
2. 判断页面类型与信息类型
3. 确定页面区块结构
4. 决定容器密度与层级表达方式
5. 选择可复用的 module / component
6. 明确状态、导航栏与交互反馈
7. 写入 `MicroApp Design`

## 视觉继承规则

- 若用户未明确指定 `MicroApp` 视觉风格，默认继承 `Shared` 中定义的样式与 token，但主题默认覆盖为浅色主题，不再默认沿用 `Shared` 的暗色倾向
- 若用户未明确指定 `MicroApp` 视觉风格，必须额外读取 `References/MicroApp/DefaultVisualLanguage.md`，以约束默认页面的审美方向、容器使用、字体与颜色策略，避免生成典型 AI 味界面
- 若用户明确指定 `MicroApp` 视觉风格，则以用户要求优先，覆盖 `Shared` 中的样式与 token

### 明确指定视觉风格的判定

- 只有当用户明确要求某种视觉语言，如极简、复古、赛博朋克、杂志感、玻璃拟态、插画风，或明确要求参考某个视觉对象时，才视为“明确指定 `MicroApp` 视觉风格”，才允许覆盖默认视觉语言
- 业务题材、内容主题、语义意象、文案氛围、世界观描述、功能隐喻，默认不视为视觉风格指令
- 如“神秘”“仪式感”“温暖”“治愈”“未来感”“高级感”等表述，默认只作为内容气质线索，不直接覆盖 `DefaultVisualLanguage`
- 若用户未直接提出视觉风格要求，即使需求中包含强题材、强意象或强氛围词，也必须优先遵循 `References/MicroApp/DefaultVisualLanguage.md`
- 题材感和氛围感优先通过文案、插图、单个视觉主体和内容语义表达，不要仅因题材词或氛围词就整体切换为强风格化视觉语言
- 处理上宁可将弱风格暗示视为内容气质，也不要将题材描述误判为用户已明确指定视觉风格

## 页面级规则

生成 `MicroApp` 时，优先读取并遵循：

- `References/MicroApp/Page Layout.md`
- `References/MicroApp/DefaultVisualLanguage.md`

规则：
- 不套用 `OpenCard` 的高度预算、容器颜色硬约束、删减逻辑


## DESIGN.md 写法要求

- `MicroApp Design` 写页面级结构、模块组合、字段与交互层级
- 只写本次页面真实存在的区块
- 不写实现代码
- 若使用受约束自定义结构，必须显式标注
- 若存在未覆盖能力，使用 `TODO` 标记，不编造

## 禁止事项

- 禁止把 `OpenCard` 的 `375px` 高度硬约束错误套用到 `MicroApp`
- 禁止把 `MicroApp` 页面结构压缩成 `OpenCard` widget 语义
- 禁止默认使用“卡片包一切”的页面结构
- 禁止让技术实现能力直接决定页面主视觉结构
