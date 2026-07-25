# 星座运势个性化服务卡模板

本文档为基于 `personalized-service-card-schema.json` 生成星座运势类个性化服务卡的标准参考模板。当识别到用户具有“星座运势”等意图时，需严格遵循以下字段约束，并**优先使用本模板中提供的预设数据和默认图标 URL**。

## 一、默认参数约束

- **AppID**: `tt07e3715e98c9aac0`（若用户未输入 AppID，则使用此默认值）
- **PlanName**: 格式为 `[星座名]运势 - 核心内容投放计划`
- **TemplateType**: `5`
- **DataFetchMode**: `"dynamic"`
- **Button**: `"查看运势详解"`
- **PrimaryColor**: `"#FBC5A4"`（仅当用户明确要求主题色时才生成，否则无需生成该字段）
- **CardBackgroundUrl**: `https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/20260426-002258.jpg`（如无其他特定要求，优先使用该默认背景图）

## 二、StaticDataContent (静态内容预设)

生成 `StaticDataContent` 时，必须优先使用以下预设的静态数据。不可擅自更改其中引用的 `IconUrl`：

```json
"StaticDataContent": {
  "ParagraphListInfo": [
    {
      "IconUrl": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_increase.png",
      "IconDesc": "上升趋势明显"
    },
    {
      "IconUrl": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_increase.png",
      "IconDesc": "贵人运旺盛"
    },
    {
      "IconUrl": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_increase.png",
      "IconDesc": "桃花运提升"
    }
  ],
  "IconTextListInfo": [
    {
      "IconUrl": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_suitable.png",
      "IconDesc": "今日宜社交"
    },
    {
      "IconUrl": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_avoid.png",
      "IconDesc": "今日忌冲动"
    }
  ],
  "IconAttributeListInfo": [
    {
      "IconUrl": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon_attr/df4e5a16ae6f47db914494ffcdcf53f9~tplv-nvscq0fgd4-jpg.jpeg",
      "IconDesc": "珍珠饰品"
    },
    {
      "IconUrl": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon_attr/35ba46d6c7804b598795030734e628e3~tplv-nvscq0fgd4-jpg.jpeg",
      "IconDesc": "水晶能量"
    },
    {
      "IconUrl": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon_attr/f3d056099a7f4653a3ad46103e013e45~tplv-nvscq0fgd4-jpg.jpeg",
      "IconDesc": "绿植生机"
    },
    {
      "IconUrl": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon_attr/b56cb825177845559df7aaa0b4f9a3f4~tplv-nvscq0fgd4-jpg.jpeg",
      "IconDesc": "金色守护"
    }
  ],
  "RecommendReasonSuffixList": [
    "今日运势",
    "今日运势",
    "今日运势"
  ]
}
```

## 三、DataContent (动态内容预设)

生成 `DataContent` 时，请优先使用以下基础框架及文案。其中具体的评分、运势文案及 `RecommendReasonPrefix` 可以根据用户的星座查询意图动态调整，但必须保证 **`IconImageURI` 与 `StaticDataContent` 中的 `IconUrl` 绝对一致**，并确保所有必填字段（包含 Schema 要求的 `ParagraphListInfo` 和 `VideoListInfo`）均被完整填充。

```json
"DataContent": {
  "RecommendReasonPrefix": "天秤座",
  "AtmosphereInfo": {
    "Title": "今日建议",
    "HighlightText": "有一点焦虑，但大事可以稳步推。",
    "CustomText": "月亮过境双子，脑子转得快但容易想岔。如果你有买房等购买计划，今天不适合立即决定，找信任的人先聊聊。",
    "ScoreDataList": [
      { "Title": "爱情", "Score": 97 },
      { "Title": "事业", "Score": 64 },
      { "Title": "财富", "Score": 93 },
      { "Title": "学习", "Score": 87 },
      { "Title": "人际", "Score": 71 }
    ]
  },
  "IconTextListInfo": {
    "Title": "今日宜忌",
    "IconTextDataList": [
      {
        "IconImageURI": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_suitable.png",
        "CustomText": "今天适合约看、约谈、约比价 —— 行动力强的一天，别浪费在纠结上。"
      },
      {
        "IconImageURI": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_avoid.png",
        "CustomText": "任何需要转账或签名的事今天只做调研不做决定。\"优惠截止今天\" 大概率是套路。"
      }
    ]
  },
  "IconAttributeListInfo": {
    "Title": "幸运事物",
    "AttributeDataList": [
      {
        "IconImageURI": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon_attr/df4e5a16ae6f47db914494ffcdcf53f9~tplv-nvscq0fgd4-jpg.jpeg",
        "Title": "珍珠",
        "SubTitle": "幸运物"
      },
      {
        "IconImageURI": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon_attr/35ba46d6c7804b598795030734e628e3~tplv-nvscq0fgd4-jpg.jpeg",
        "Title": "水晶",
        "SubTitle": "幸运物"
      },
      {
        "IconImageURI": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon_attr/f3d056099a7f4653a3ad46103e013e45~tplv-nvscq0fgd4-jpg.jpeg",
        "Title": "吉时",
        "SubTitle": "14点"
      },
      {
        "IconImageURI": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon_attr/b56cb825177845559df7aaa0b4f9a3f4~tplv-nvscq0fgd4-jpg.jpeg",
        "Title": "方位",
        "SubTitle": "东南"
      }
    ]
  },
  "ParagraphListInfo": [
    {
      "Title": "事业运势",
      "TagMap": {
        "TagText": "上升",
        "TagIcon": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_increase.png"
      },
      "CustomText": "今日事业运势呈上升趋势，有贵人相助，工作推进顺利。"
    },
    {
      "Title": "感情运势",
      "TagMap": {
        "TagText": "旺盛",
        "TagIcon": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_increase.png"
      },
      "CustomText": "感情运势良好，单身者易遇到心仪对象，有伴侣者适合深入交流。"
    },
    {
      "Title": "财富运势",
      "TagMap": {
        "TagText": "平稳",
        "TagIcon": "https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_increase.png"
      },
      "CustomText": "财运平稳，偏财机会不多，不宜进行高风险投资，守成为主。"
    }
  ],
  "VideoListInfo": {
    "Title": "相关视频",
    "VideoDataList": [
      {
        "VideoTitle": "今日运势解析",
        "VideoURL": "https://www.douyin.com/video/1234567890123456789?x-expires=1714400000",
        "VideoCover": "https://p3.douyinpic.com/aweme/1080x1080/aweme-avatar/123456789.jpeg?x-expires=1714400000",
        "ItemID": "1234567890123456789",
        "AuthorName": "星座占卜师",
        "AuthorIcon": "https://p3.douyinpic.com/aweme/1080x1080/aweme-avatar/123456789.jpeg?x-expires=1714400000",
        "HighQualityText": "详细解读今日在事业、爱情、财运方面的运势走向。",
        "ShareLink": "https://v.douyin.com/xxxxxx/"
      },
      {
        "VideoTitle": "十二星座相处指南",
        "VideoURL": "https://www.douyin.com/video/9876543210987654321?x-expires=1714400000",
        "VideoCover": "https://p3.douyinpic.com/aweme/1080x1080/aweme-avatar/987654321.jpeg?x-expires=1714400000",
        "ItemID": "9876543210987654321",
        "AuthorName": "星座小达人",
        "AuthorIcon": "https://p3.douyinpic.com/aweme/1080x1080/aweme-avatar/987654321.jpeg?x-expires=1714400000",
        "HighQualityText": "掌握这些技巧，让你和他们的相处更加融洽愉快。",
        "ShareLink": "https://v.douyin.com/yyyyyy/"
      }
    ]
  }
}
```

> **注意：**
> 1. 根据 `personalized-service-card-schema.json` 定义，`ParagraphListInfo` 和 `VideoListInfo` 在 `DataContent` 中是**必填**字段，请务必保证这两个字段被正确生成，不可遗漏。
> 2. `VideoCover`、`VideoURL` 和 `AuthorIcon` 字段必须**完整保留原始 URL 的所有 query 参数**（包括 `x-expires` 和签名等），严禁截断。
> 3. 必须通过调用分享链接工具生成 `PageURL` 字段，并在生成之前完成 `PageIndex` 中对图片 URL 的编码逻辑。
