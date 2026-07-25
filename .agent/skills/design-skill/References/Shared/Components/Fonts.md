# Fonts

## 用途

本文档用于定义异形卡 widget 中的通用文本样式，主要服务于自由文本内容，例如：

- 标题
- 副标题
- 段落正文
- 辅助说明
- 注释性文字

本文档只定义“非组件化文本”的字体样式选择规则，用于指导 AI 在生成卡片内容时，为段落性、说明性、标题性文字选择合适的字体样式。

本文档不负责定义以下内容：

- Tag 、button等组件中的文字样式
- 指标数字、价格、比分等特殊数字类文字样式

这些内容应在各自的组件文档或专门的文本规范中定义。

使用原则：

- 当文字属于卡片中的自由文本内容时，优先从本文档中选择样式
- 当文字属于某个具体组件的内部内容时，优先遵循该组件文档
- 当组件文档中的文字规则与本文档冲突时，以组件文档为准

## 通用字体

| Name             | 含义         | Font Size  | Font Weight     | Font Family   | Font Color       |
| ---------------- | ---------- | ---------- | --------------- | ------------- | ---------------- |
| `title`          | 主标题        | `text.3xl` | `font.medium`   | `font.system` | `TextPrimary`    |
| `subtitle`       | 副标题        | `text.md`  | `font.regular`  | `font.system` | `TextTertiary`   |
| `body-primary`   | 一级正文       | `text.lg`  | `font.regular`  | `font.system` | `TextSecondary`  |
| `body-secondary` | 二级正文       | `text.md`  | `font.regular`  | `font.system` | `TextTertiary`   |
| `body-tertiary`  | 三级正文 / 弱正文 | `text.sm`  | `font.regular`  | `font.system` | `TextTertiary`   |
| `caption`        | 辅助说明 / 注释  | `text.sm`  | `font.regular`  | `font.system` | `TextQuaternary` |
| `hero-title`     | Hero 级主标题  | `text.4xl` | `font.semibold` | `font.brand`  | `TextPrimary`    |


- 默认情况下，标题一律使用 `title`
- 仅当用户明确要求标题需要更强视觉冲击、更高强调级或承担主视觉文案角色时，才允许升级为 `hero-title`


## 强调字体

强调字体`emphasis` 不是独立文本样式，而是通用文本的局部强调修饰规则。当某个词、短语或局部片段需要提升视觉权重时使用。

适用范围：
- `subtitle`
- `body-primary`
- `body-secondary`
- `body-tertiary`

规则：
- 保持原正文样式的 `Font Size` 不变
- 保持原正文样式的 `Font Family` 不变
-  `Line Height` 跟随原字体 token 定义，不单独改动
- `Font Weight` 提升为 `font.medium`
- `Font Color` 提升为 `TextPrimary`
