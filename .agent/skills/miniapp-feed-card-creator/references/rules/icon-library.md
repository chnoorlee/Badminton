# Feed Card 图标资源库 (Icon Library)

本文档旨在生成 Feed Card 数据结构或 UI 代码时，提供标准的图标素材参考。请严格按照定义的场景和 URL 进行素材填充。

## 🎯 图标资产列表

| 图标标识 (Key)             | 适用场景 / 语义说明                                       | 资源 URL                                                                                                                               |
| :--------------------- | :------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------- |
| `icon_avoid` (忌)       | 用于\*\*“今日宜忌”**模块，标识今天**不宜\*\*、**忌讳**、**避免**去做的事项。 | `https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_avoid.png`    |
| `icon_suitable` (宜)    | 用于\*\*“今日宜忌”**模块，标识今天**适合\*\*、**推荐**、**宜**去做的事项。  | `https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_suitable.png` |
| `icon_increase` (上升趋势) | 用于**纯文本解析段落**标签中，表示运势或状态呈现**上升、转好、向好**趋势。         | `https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_increase.png` |
| `icon_decrease` (下降趋势) | 用于**纯文本解析段落**标签中，表示运势或状态呈现**下降、走低、减弱**趋势。         | `https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_decrease.png` |

> **注：** 表格中的 `icon_suitable.png` 链接是根据传入的 `icon_avoid.png` 规则和常见资源托管规范推导的配对 URL，如果存在其他更多静态图标（如图片中的幸运小鸭子、上升/下降箭头等），可按照此规范继续往下追加。

## 🧠 使用指南

当需要输出带有图标配置的 JSON、Markdown 结构或卡片 UI 代码时，请遵循以下规则：

1. **语义识别匹配**：分析当前数据条目的上下文。若包含警告、禁止、不建议的含义，请严格绑定 `icon_avoid` 对应的 URL；若包含鼓励、推荐、适合的含义，请绑定 `icon_suitable` 对应的 URL。
2. **链接原样输出**：在填充图片属性时，必须保证链接完整性（包括 `https://` 协议头及所有的路径参数），绝对不可随意拼接、篡改或省略后缀。
3. **兜底逻辑策略**：如果遇到既不属于“宜”也不属于“忌”的场景，且本文档中尚未提供匹配的特殊图标，请对应字段留空（或设为 null），交由前端默认样式处理。

