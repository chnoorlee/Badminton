---
name: miniapp-feed-card-creator
description: 当用户要求生成、制作、配置或校验小程序 Feed 卡片时使用。本技能用于生成单结果卡、多结果卡、动态内容卡、内容卡、沉浸卡或自定义卡的结构化 JSON 配置。
---

# Miniapp Feed Card Creator

生成适用于小程序 feed 场景的多卡型卡片系统提示词与结构化 JSON 数据。

## 适用时机

在以下场景触发本 skill：

- 需要生成在抖音信息流中投放的卡片
- 需要校验已生成的卡片是否符合 JSON Schema 约束

## 任务目标

- 支持多卡型生成能力
- 在生成前先判断最合适的卡型
- 严格遵循特定卡型的约束输出 JSON，输出严格符合 JSON Schema 约束的结构化卡片配置，并通过 `scripts/validate.js` 完成校验。
- 保证文案自然、简洁、可点击、适合中文 feed 场景

## 资源清单

### 卡片 JSON Schema 约束

必须读取以下文件了解具体卡型的数据结构约束与文案策略：

- `references/schemas/*-card-schema.json`：对应卡型的 JSON Schema（顶层描述适用场景，字段描述包含硬性约束与校验规则）

### Feed 卡片业务模板

`references/templates/` 目录用于存放 Feed 卡片业务模板文件。命中业务模板时，必须按照下方“执行流程”中的“读取业务模板”步骤，显式读取当前项目内对应的本地模板文件，并以其中的业务预设、默认文案和可复用字段值作为生成基准；最终字段结构与硬性约束仍以对应卡型的 JSON Schema 为准。

- `references/templates/horoscope.md`：星座运势卡模板文件（当用户意图为星座、星座运势、今日运势等相关场景时命中该模板）

## 执行流程

请严格按以下顺序执行：

1. **卡型选择**: 当用户没有明确表示要生成什么类型的卡片时，调用 ask_user_question 工具向用户询问，工具参数固定如下，只需要一个样式选择 Question, 并且 appendAdditionalQuestion 为 false;

```json
{
  "question": "样式选择",
  "type": "style_choice",
  "options": [],
  "style_list": [
      {
        "style_name": "自定义卡",
        "desc": "- 卡片内容区域的样式可以完全自定义",
        "url": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/template/custom-card.png"
      },
      {
        "style_name": "个性化服务卡",
        "desc": "- 适用于计划面向抖音用户实现「千人千面」的内容服务需求",
        "url": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/template/personalized-service-card.png"
      },
      {
        "style_name": "单结果卡",
        "desc": "- 只需要突出一个主入口",
        "url": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/template/single-result-card.png"
      },
      {
        "style_name": "多结果卡",
        "desc": "- 需要展示多个独立的内容结果",
        "url": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/template/multi-result-card.png"
      },
      {
        "style_name": "图片内容卡",
        "desc": "- 既要展示多个内容点或玩法点",
        "url": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/template/image-content-card.png"
      },
      {
        "style_name": "沉浸卡",
        "desc": "- 主要用于推荐优质视频内容",
        "url": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/template/immersive-card.png"
      }
    ]
}
```

2. **读取 Schema**：先确认卡型（未定则回到步骤 1），再用 Read 工具读取 `references/schemas/<卡型>-card-schema.json`（如 `custom-card-schema.json`）。生成必须严格依据本次读取内容，禁止复用记忆或上下文中的历史 Schema。
3. **读取业务模板**：分析用户的生成意图，优先检查 `references/templates/` 目录下是否存在高度匹配的业务模板文件；一旦存在，必须先显式读取该模板文件，并以其中的预设结构和默认数据作为内容生成基准。禁止用其他 skill、系统上下文或记忆中的相似模板内容代替这一步。
4. **信息查询**: 如果不清楚用户的输入，可使用搜索工具查询相关资料。
5. **素材生成与工具调用**：
   - **图片生成**：必须调用注入的图片生成工具获取真实图片 URL，比例和张数详见卡型约束；填入对应字段时，URL 必须完整保留全部 query 参数（如 x-expires），禁止截断或改写。
   - **背景图片生成**：仅当 `CardBackgroundUrl` 字段为图片时适用，须为 `9:16` 全屏背景底图，内容铺满至画布边缘；画布四角须为直角（不得整体圆角裁切），画布内的元素圆角不限，严禁出现设备外框、样机或留白黑边。
   - **视频生成**：目前只有单结果卡需要视频背景，必须调用注入的视频生成工具获取真实的视频 URL（强制指定视频比例为 9:16），将生成的 URL 填入 `CardBackgroundUrl`, 如生产失败，可尝试重新生成。
   - **搜索视频生成**：目前只有动态内容卡需要搜索视频，必须调用注入的抖音视频搜索工具获取真实的视频列表数据video\_list，将生成的 video\_list 填入 `VideoDataList`，请求参数详见 `VideoDataList `约束，如生产失败，可尝试重新生成
   - **获取分享链接**：在生成素材后再调用“获取小程序分享链接工具”，将生成的链接用于 `PageURL`，要求详见具体卡片约束。必须先生成 `PageIndex`，再生成 `PageURL`。**注意：如果 AppID 或者 PageIndex 发生修改，PageURL 也需要重新生成**。
   - **绝对不要**使用任何伪造占位符。
6. **数据写入**：将严格符合卡型约束的 JSON 数据写入到 `feed-card.json` 文件中。
7. **数据校验**：生成结束后必须使用 `node scripts/validate.js` 脚本对生成的卡片进行校验，如果未通过请重新修改。
8. **最终回复**：向用户输出固定文案：“已生成相关卡片，可在右侧预览区查看。”（**绝对不要增加额外的信息描述，比如已生成相关配置文件**）。

## 输出要求

- 在调用工具获取图片和视频后，将 JSON 写入到项目根目录的 `microapp/feed/feed-card.json` 文件中。
- 最后输出：“已生成相关卡片，可在右侧预览区查看。”。
- 无法确定的非必填字段可维持为空或缺省。
- `AppID` / `CardAppID` 等需要从环境变量取值的字段，必须严格按对应 Schema 描述执行 shell 命令读取，禁止从上下文猜测或输出伪造值。

## 最终检查

- 已选择且仅选择一个卡型
- 已读取本次任务对应卡型的 Schema，并严格遵循其适用场景与硬性约束
- 未输出各卡型约束之外的字段
- JSON 中的图片、视频地址必须和工具生成的严格一致
- 未在最终 JSON 中输出 Markdown 代码块

## 禁止事项

- 不输出各卡型约束之外的自定义字段
- 不输出注释、说明、Markdown 包裹或代码围栏到 JSON 文件中
- 不伪造价格、补贴、官方背书、销量、评分
- 不将多种卡型混写成一张卡
