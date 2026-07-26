/** 星座运势 Feed / 接口共用的卡片内容结构（与 feed-card.json DataContent 对齐） */

export interface HoroscopeScoreItem {
  Title: string
  Score: number
}

export interface HoroscopeIconTextItem {
  IconImageURI: string
  CustomText: string
}

export interface HoroscopeAttributeItem {
  IconImageURI: string
  Title: string
  SubTitle: string
}

export interface HoroscopeVideoItem {
  VideoTitle: string
  VideoURL: string
  VideoCover: string
  ItemID: string
  AuthorName: string
  AuthorIcon: string
  HighQualityText: string
  ShareLink: string
}

export interface HoroscopeParagraphTag {
  TagText: string
  TagIcon: string
}

export interface HoroscopeParagraphItem {
  Title: string
  TagMap: HoroscopeParagraphTag
  CustomText: string
}

export interface HoroscopeCardContent {
  AtmosphereInfo: {
    Title: string
    HighlightText: string
    CustomText: string
    ScoreDataList: HoroscopeScoreItem[]
  }
  IconTextListInfo: {
    Title: string
    IconTextDataList: HoroscopeIconTextItem[]
  }
  IconAttributeListInfo: {
    Title: string
    AttributeDataList: HoroscopeAttributeItem[]
  }
  VideoListInfo: {
    Title: string
    VideoDataList: HoroscopeVideoItem[]
  }
  ParagraphListInfo: HoroscopeParagraphItem[]
}
