import { Injectable } from '@nestjs/common';
import {
  getDailyHoroscope as dbGetDailyHoroscope,
  getHoroscopeHistory as dbGetHoroscopeHistory,
  getPublicDailyHoroscope,
  getUserConstellation as dbGetUserConstellation,
  saveDailyHoroscope as dbSaveDailyHoroscope,
  saveUserConstellation as dbSaveUserConstellation,
} from './horoscope.repository';
import type { HoroscopeRecord } from './horoscope.repository';
import type { HoroscopeLuckySnapshotJson } from './lucky-pools';
import { formatLuckyPoolNamesForPrompt, parseLuckySnapshot, resolveLucky } from './lucky-pools';
import { searchVideo, type VideoSearchItem } from '@open-dy/ai_coding_sdk/openapi';
import { generate, type GenerateMessage } from '@open-dy/ai_coding_sdk/ai_platform_llm';

/** 宜忌 / 趋势图标：不读 feed-card.json，固定 CDN（与业务约定一致） */
const HOROSCOPE_UI_ICONS = {
  suitable:
    'https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_suitable.png',
  avoid:
    'https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_avoid.png',
  increase:
    'https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_increase.png',
  decrease:
    'https://lf3-static.bytednsdoc.com/obj/eden-cn/kuLauvyM-tyvmahsWulwV-upfbvK/ljhwZthlaukjlkulzlp/ai/feed-card/icon/icon_decrease.png',
} as const;

/**
 * 星座运势业务服务。
 * 内聚数据库、LLM 与数据结构组装逻辑，便于复制到开发者仓库的独立业务模块。
 */
/** 抖音视频搜索 → VideoListInfo.VideoDataList 单条结构 */
interface VideoDataListItem {
  VideoTitle: string;
  VideoURL: string;
  VideoCover: string;
  ItemID: string;
  AuthorName: string;
  AuthorIcon: string;
  HighQualityText: string;
  ShareLink: string;
}

type VideoSearchItemWithDisplayFields = VideoSearchItem & {
  video_url?: string;
  share_link?: string;
  author_name?: string;
  author_icon?: string;
  high_quality_text?: string;
};

@Injectable()
export class HoroscopeService {
  /**
   * 调用抖音视频搜索，取 video_list（兼容 data 单层或嵌套）。
   */
  private async getVideoListFromSearch(
    keyword: string,
    delegateToken?: string,
    count = 5,
  ): Promise<VideoSearchItem[]> {
    try {
      const response = await searchVideo(
        { device_id: 0, keyword, count },
        { delegateToken },
      );
      const payload = response.data as unknown;
      if (payload && typeof payload === 'object' && 'video_list' in payload) {
        const list = (payload as { video_list: VideoSearchItem[] }).video_list;
        return Array.isArray(list) ? list : [];
      }
      if (
        payload &&
        typeof payload === 'object' &&
        'data' in payload &&
        (payload as { data?: { video_list?: VideoSearchItem[] } }).data
          ?.video_list
      ) {
        const inner = (payload as { data: { video_list: VideoSearchItem[] } })
          .data.video_list;
        return Array.isArray(inner) ? inner : [];
      }
      return [];
    } catch (error: unknown) {
      console.error('[ERROR] 获取视频搜索数据失败:', error);
      return [];
    }
  }

  private extractItemIdFromUrl(url: string): string {
    const match = url.match(/\/video\/(\d+)\//);
    return match ? match[1] : '';
  }

  private convertVideoSearchToVideoData(
    videoList: VideoSearchItem[],
  ): VideoDataListItem[] {
    return videoList.map((video) => {
      const displayVideo = video as VideoSearchItemWithDisplayFields;
      const videoUrl = String(displayVideo.video_url || video.link || '').trim();
      const shareLink = String(displayVideo.share_link || video.link || '').trim();
      const itemId =
        String(video.item_id || '').trim() ||
        this.extractItemIdFromUrl(videoUrl || shareLink);
      let authorName = String(
        displayVideo.author_name || video.nickname || '',
      ).trim();
      if (authorName.length > 20) {
        authorName = authorName.slice(0, 20);
      }
      const authorIcon = String(displayVideo.author_icon || video.avatar || '');
      const hq = String(displayVideo.high_quality_text || '').trim();
      return {
        VideoTitle: String(video.title || ''),
        VideoURL: videoUrl,
        VideoCover: String(video.cover || ''),
        ItemID: itemId,
        AuthorName: authorName,
        AuthorIcon: authorIcon,
        HighQualityText: hq || `${authorName || '作者'}的精选内容`,
        ShareLink: shareLink || videoUrl,
      };
    });
  }

  /** 多取几条后随机选 2 条，满足 VideoDataList 展示策略 */
  private pickTwoVideoItems(videos: VideoSearchItem[]): VideoSearchItem[] {
    if (videos.length <= 2) {
      return [...videos];
    }
    const shuffled = [...videos];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, 2);
  }

  async getUserConstellation(
    openid: string,
  ): Promise<{ constellation: string | null; hasConstellation: boolean }> {
    const userRecord = await dbGetUserConstellation(openid);
    const constellation =
      typeof userRecord === 'string'
        ? userRecord
        : userRecord?.constellation || null;
    return { constellation, hasConstellation: !!constellation };
  }

  async saveUserConstellation(
    openid: string,
    constellation: string,
  ): Promise<{
    success: boolean;
    message?: string;
    hasConstellation?: boolean;
  }> {
    const existingRecord = await dbGetUserConstellation(openid);
    if (existingRecord) {
      return {
        success: false,
        message: '您已经设置了星座，无法修改',
        hasConstellation: true,
      };
    }

    const success = await dbSaveUserConstellation(openid, constellation);
    return { success };
  }

  async getDailyHoroscope(
    openid: string,
    date: string,
    useLLM?: boolean,
    constellationParam?: string,
    delegateToken?: string,
  ): Promise<unknown> {
    const constellation = await this.resolveConstellation(
      openid,
      constellationParam,
    );
    let horoscope = await dbGetDailyHoroscope(openid, constellation, date);

    if (!horoscope) {
      const today = new Date().toISOString().split('T')[0];
      if (date < today) {
        throw new Error('该日期暂无运势记录');
      }
      horoscope = await this.generateHoroscope(
        openid,
        constellation,
        date,
        useLLM,
        delegateToken,
      );
    }

    return this.convertToHoroscopeCardContent(
      horoscope,
      constellation,
      delegateToken,
    );
  }

  async getHoroscopeHistory(
    openid: string,
    page: number,
    pageSize: number,
  ): Promise<{ history: unknown[]; dates: string[] }> {
    const history = await dbGetHoroscopeHistory(openid, page, pageSize);
    return {
      history,
      dates: history.map((item: { date: string }) => item.date),
    };
  }

  async getPublicHoroscope(
    constellation: string,
    date: string,
    delegateToken?: string,
  ): Promise<unknown> {
    const hasRichParagraphFields = (record: any): boolean => {
      const mustHave = [
        record?.love_desc,
        record?.career_desc,
        record?.wealth_desc,
        record?.love_tag,
        record?.career_tag,
        record?.wealth_tag,
        record?.love_trend,
        record?.career_trend,
        record?.wealth_trend,
      ];
      return mustHave.every((item) => String(item ?? '').trim().length > 0);
    };

    // 先查库（任意用户对该星座+日期生成过则复用）
    const record = await getPublicDailyHoroscope(constellation, date);
    if (record && hasRichParagraphFields(record)) {
      return this.convertToHoroscopeCardContent(
        record,
        constellation,
        delegateToken,
      );
    }

    // 库中无数据，或历史缓存缺少段落/标签字段 → 用 LLM 重生并以 public 覆盖缓存
    const generated = await this.generateHoroscope('public', constellation, date, true, delegateToken);
    if (generated) {
      return this.convertToHoroscopeCardContent(
        generated,
        constellation,
        delegateToken,
      );
    }

    // LLM 失败兜底：返回默认随机运势
    return this.convertToHoroscopeCardContent(
      { constellation, date, ...this.generateDefaultHoroscope() },
      constellation,
      delegateToken,
    );
  }

  /**
   * 获取 Feed 卡数据，格式符合 feed-card.json 的 DataSchema。
   */
  async getFeedCardData(
    openid: string,
    constellationParam?: string,
    delegateToken?: string,
  ): Promise<unknown> {
    const constellation = await this.resolveConstellation(
      openid,
      constellationParam,
    );
    const today = new Date().toISOString().split('T')[0];
    let horoscope = await dbGetDailyHoroscope(openid, constellation, today);

    if (!horoscope) {
      horoscope = await this.generateHoroscope(
        openid,
        constellation,
        today,
        true,
        delegateToken,
      );
    }
    if (!horoscope) {
      throw new Error('生成今日运势失败');
    }

    return this.convertToHoroscopeCardContent(
      horoscope,
      constellation,
      delegateToken,
      true,
    );
  }

  private async resolveConstellation(
    openid: string,
    constellationParam?: string,
  ): Promise<string> {
    if (constellationParam) {
      return constellationParam;
    }

    const userRecord = await dbGetUserConstellation(openid);
    if (!userRecord) {
      throw new Error('用户未设置星座');
    }

    return typeof userRecord === 'string'
      ? userRecord
      : userRecord.constellation;
  }

  private async callLLM(
    userInput: string,
    systemPrompt?: string,
    delegateToken?: string,
  ): Promise<string> {
    // 请根据用户选择的模型进行替换
    const modelTenant = 'all';
    const modelKey = 'Doubao-1.5-lite-32k';

    if (!modelTenant) {
      throw new Error('请替换modelTenant的值');
    }
    if (!modelKey) {
      throw new Error('请替换modelKey的值');
    }

    const messages: GenerateMessage[] = [];

    if (systemPrompt) {
      messages.push({
        Role: 'assistant',
        Content: systemPrompt,
      });
    }

    messages.push({
      Role: 'user',
      Content: userInput,
    });

    const response = await generate(
      {
        Messages: messages,
        Source: 4,
        ModelTenant: modelTenant,
        ModelKey: modelKey,
        Params: {
          Temperature: 0.7,
          MaxTokens: 1024,
        },
      },
      {
        accessToken: delegateToken,
      },
    );

    if (response.err_no !== 0) {
      console.error('LLM调用失败:', response);
      throw new Error(response.err_msg || 'ai_platform_llm_error');
    }

    return response.data?.Message?.Content ?? '';
  }

  private async generateHoroscope(
    openid: string,
    constellation: string,
    date: string,
    useLLM?: boolean,
    delegateToken?: string,
  ): Promise<HoroscopeRecord | null> {
    let horoscopeData = this.generateDefaultHoroscope();

    let parsedLLMData: Record<string, unknown> | null = null;
    if (useLLM) {
      try {
        const systemPrompt = `你是星座运势分析师，只返回 JSON，所有字段均为字符串或数字，不要嵌套数组/对象。
字段：love_score、career_score、wealth_score、study_score、social_score（数字）、advice、suitable、avoid、lucky_item_1、lucky_item_2、lucky_time、lucky_direction、love_desc、career_desc、wealth_desc、love_trend、career_trend、wealth_trend、love_tag、career_tag、wealth_tag。
${formatLuckyPoolNamesForPrompt()}
lucky_item_1、lucky_item_2 为两件不同幸运物（从候选中选）；lucky_time 从吉时候选中选；lucky_direction 从方位候选中选；值须与候选完全一致。
*_desc 30-50 字；*_trend 仅「上升」「下降」；*_tag 2-4 字趋势标签（勿直接用「上升」「下降」）；*_score 分数范围 0-100。`;
        const llmResponse = await this.callLLM(
          `请生成${constellation}在${date}的运势`,
          systemPrompt,
          delegateToken,
        );
        console.log('[DEBUG] LLM raw response:', llmResponse);
        const jsonMatch = llmResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsedLLMData = JSON.parse(jsonMatch[0]) as Record<string, unknown>;
          console.log('[DEBUG] LLM parsed JSON:', parsedLLMData);
          horoscopeData = { ...horoscopeData, ...parsedLLMData };
        } else {
          console.warn('[WARN] LLM response has no JSON object:', llmResponse);
        }
      } catch (error: unknown) {
        console.error('[ERROR] LLM 调用失败，使用默认运势:', error);
      }
    }

    const snapshot: HoroscopeLuckySnapshotJson = resolveLucky(useLLM ? parsedLLMData : null);
    console.log('[Lucky] 幸运事物:', snapshot.lucky_items.map((x) => x.name).join('、'), '| 吉时:', snapshot.time.name, '| 方位:', snapshot.direction.name);
    const luckyThingsJsonStr = JSON.stringify(snapshot);
    horoscopeData = {
      ...horoscopeData,
      lucky_items: snapshot.lucky_items.map((x) => x.name),
      lucky_direction: snapshot.direction.name,
      lucky_time: snapshot.time.name,
    };

    const savePayload = {
      openid,
      constellation,
      date,
      summary: horoscopeData.advice,
      love_score: horoscopeData.love_score,
      career_score: horoscopeData.career_score,
      wealth_score: horoscopeData.wealth_score,
      study_score: horoscopeData.study_score,
      social_score: horoscopeData.social_score,
      suitable: horoscopeData.suitable,
      unsuitable: horoscopeData.avoid,
      lucky_item: snapshot.lucky_items.map((x) => x.name).join('、'),
      lucky_things_json: luckyThingsJsonStr,
      lucky_direction: snapshot.direction.name,
      lucky_time: snapshot.time.name,
      love_desc: String(horoscopeData.love_desc || ''),
      career_desc: String(horoscopeData.career_desc || ''),
      wealth_desc: String(horoscopeData.wealth_desc || ''),
      love_trend: String(horoscopeData.love_trend || ''),
      career_trend: String(horoscopeData.career_trend || ''),
      wealth_trend: String(horoscopeData.wealth_trend || ''),
      love_tag: String(horoscopeData.love_tag || ''),
      career_tag: String(horoscopeData.career_tag || ''),
      wealth_tag: String(horoscopeData.wealth_tag || ''),
    };
    const savedOk = await dbSaveDailyHoroscope(savePayload);
    if (!savedOk) {
      throw new Error('保存每日运势失败');
    }

    const saved = await dbGetDailyHoroscope(openid, constellation, date);
    if (!saved) return null;
    return {
      ...saved,
      lucky_things_json: saved.lucky_things_json ?? luckyThingsJsonStr,
      love_desc: String(horoscopeData.love_desc || saved.love_desc || ''),
      career_desc: String(horoscopeData.career_desc || saved.career_desc || ''),
      wealth_desc: String(horoscopeData.wealth_desc || saved.wealth_desc || ''),
      love_trend: String(horoscopeData.love_trend || saved.love_trend || ''),
      career_trend: String(horoscopeData.career_trend || saved.career_trend || ''),
      wealth_trend: String(horoscopeData.wealth_trend || saved.wealth_trend || ''),
      love_tag: String(horoscopeData.love_tag || saved.love_tag || ''),
      career_tag: String(horoscopeData.career_tag || saved.career_tag || ''),
      wealth_tag: String(horoscopeData.wealth_tag || saved.wealth_tag || ''),
    };
  }

  private generateDefaultHoroscope(): {
    love_score: number;
    career_score: number;
    wealth_score: number;
    study_score: number;
    social_score: number;
    advice: string;
    suitable: string;
    avoid: string;
    lucky_items: string[];
    lucky_direction: string;
    lucky_time: string;
    love_desc: string;
    career_desc: string;
    wealth_desc: string;
    love_trend: string;
    career_trend: string;
    wealth_trend: string;
    love_tag: string;
    career_tag: string;
    wealth_tag: string;
  } {
    const defSnap = resolveLucky(null);
    return {
      love_score: Math.floor(Math.random() * 30) + 65,
      career_score: Math.floor(Math.random() * 30) + 65,
      wealth_score: Math.floor(Math.random() * 30) + 65,
      study_score: Math.floor(Math.random() * 30) + 65,
      social_score: Math.floor(Math.random() * 30) + 65,
      advice: '今天适合与朋友聚会，保持开放心态',
      suitable: '社交 学习 整理思绪',
      avoid: '冲动消费 冒险投资',
      lucky_items: defSnap.lucky_items.map((x) => x.name),
      lucky_direction: defSnap.direction.name,
      lucky_time: defSnap.time.name,
      love_desc: '感情运势不错，适合表达心意',
      career_desc: '工作状态平稳，适合推进手头项目',
      wealth_desc: '财运平稳，注意理性消费',
      love_trend: '上升',
      career_trend: '下降',
      wealth_trend: '上升',
      love_tag: '持续走高',
      career_tag: '略有下降',
      wealth_tag: '稳中向好',
    };
  }

  /**
   * 将数据库记录转换为前端 horoscope-ui 套件所需的 HoroscopeCardContent 形状（与 Feed DataContent 字段一致）。
   */
  private async convertToHoroscopeCardContent(
    horoscope: any,
    constellation: string,
    delegateToken?: string,
    includeVideoList = false,
  ): Promise<unknown> {
    const trendIconMap: Record<string, string> = {
      '上升': HOROSCOPE_UI_ICONS.increase,
      '下降': HOROSCOPE_UI_ICONS.decrease,
    };
    const toSafeText = (value: unknown): string => {
      if (typeof value === 'string') return value.trim();
      if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
        return String(value).trim();
      }
      return '';
    };
    const preferModelText = (value: unknown, fallback: string): string => {
      const text = toSafeText(value);
      return text ? text : fallback;
    };
    // 幸运四格：lucky_things_json（大模型落库快照）→ lucky_item / lucky_time / lucky_direction（库字段）→ 词表随机
    const snap = parseLuckySnapshot(horoscope.lucky_things_json);
    const luckyParts = String(horoscope.lucky_item || '')
      .split(/[、,，]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const randFill = resolveLucky(null);
    const pickItem = (idx: 0 | 1) => {
      const fromSnap = snap.lucky_items[idx];
      if (fromSnap?.name) return { name: fromSnap.name, url: fromSnap.url || '' };
      const fromStr = luckyParts[idx];
      if (fromStr) return { name: fromStr, url: '' };
      const fromPool = randFill.lucky_items[idx];
      return { name: fromPool.name, url: fromPool.url || '' };
    };
    const timeStr = String(horoscope.lucky_time || '').trim();
    const dirStr = String(horoscope.lucky_direction || '').trim();
    const pickTime = () => {
      if (snap.time?.name) return { name: snap.time.name, url: snap.time.url || '' };
      if (timeStr) return { name: timeStr, url: '' };
      return { name: randFill.time.name, url: randFill.time.url || '' };
    };
    const pickDir = () => {
      if (snap.direction?.name) return { name: snap.direction.name, url: snap.direction.url || '' };
      if (dirStr) return { name: dirStr, url: '' };
      return { name: randFill.direction.name, url: randFill.direction.url || '' };
    };
    const item0 = pickItem(0);
    const item1 = pickItem(1);
    const timeCell = pickTime();
    const dirCell = pickDir();
    const fourTitles = [item0.name, item1.name, timeCell.name, dirCell.name];
    const fourSubTitles = ['幸运物', '幸运物', '吉时', '方位'];
    const fourUrls = [item0.url, item1.url, timeCell.url, dirCell.url];

    let videoDataList: VideoDataListItem[] = [];
    if (includeVideoList) {
      const videoKeyword = `${constellation}今日运势`;
      const rawVideoList = await this.getVideoListFromSearch(
        videoKeyword,
        delegateToken,
        5,
      );
      const picked = this.pickTwoVideoItems(rawVideoList);
      videoDataList = this.convertVideoSearchToVideoData(picked);
    }

    const loveScore = Number(horoscope.love_score) || 80;
    const careerScore = Number(horoscope.career_score) || 80;
    const wealthScore = Number(horoscope.wealth_score) || 80;
    const studyScore = Number(horoscope.study_score) || 80;
    const socialScore = Number(horoscope.social_score) || 80;

    return {
      RecommendReasonPrefix: constellation,
      AtmosphereInfo: {
        Title: `${constellation} · 今日运势`,
        HighlightText: '整体运势分析',
        CustomText: String(horoscope.summary || '保持积极心态相信自己'),
        ScoreDataList: [
          { Title: '爱情', Score: loveScore },
          { Title: '事业', Score: careerScore },
          { Title: '财富', Score: wealthScore },
          { Title: '学习', Score: studyScore },
          { Title: '人际', Score: socialScore },
        ],
      },
      IconTextListInfo: {
        Title: '今日宜忌',
        IconTextDataList: [
          {
            IconImageURI: HOROSCOPE_UI_ICONS.suitable,
            CustomText: String(horoscope.suitable || '社交 学习'),
          },
          {
            IconImageURI: HOROSCOPE_UI_ICONS.avoid,
            CustomText: String(horoscope.unsuitable || '冲动消费'),
          },
        ],
      },
      IconAttributeListInfo: {
        Title: '幸运事物',
        AttributeDataList: [0, 1, 2, 3].map((index) => ({
          IconImageURI: String(fourUrls[index] || ''),
          Title: String(fourTitles[index] || ''),
          SubTitle: String(fourSubTitles[index] || ''),
        })),
      },
      VideoListInfo: {
        Title: '相关视频',
        VideoDataList: videoDataList,
      },
      ParagraphListInfo: [
        {
          Title: '爱情运势',
          TagMap: { TagText: String(horoscope.love_tag || '持续走高'), TagIcon: trendIconMap[String(horoscope.love_trend || '上升')] || '' },
          CustomText: preferModelText(
            horoscope.love_desc,
            `今天爱情运势指数为${loveScore}分 保持积极心态`,
          ),
        },
        {
          Title: '事业运势',
          TagMap: { TagText: String(horoscope.career_tag || '略有下降'), TagIcon: trendIconMap[String(horoscope.career_trend || '下降')] || '' },
          CustomText: preferModelText(
            horoscope.career_desc,
            `今天事业运势指数为${careerScore}分 适合社交学习`,
          ),
        },
        {
          Title: '财富运势',
          TagMap: { TagText: String(horoscope.wealth_tag || '稳中向好'), TagIcon: trendIconMap[String(horoscope.wealth_trend || '上升')] || '' },
          CustomText: preferModelText(
            horoscope.wealth_desc,
            `今天财富运势指数为${wealthScore}分 幸运方位在${dirCell.name}`,
          ),
        },
      ],
    };
  }

}
