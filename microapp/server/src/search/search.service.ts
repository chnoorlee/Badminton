import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

type SearchKind = 'venue' | 'event' | 'product' | 'player' | 'coaching' | 'community';

export interface SearchItem {
  id: string;
  kind: SearchKind;
  title: string;
  subtitle: string;
  badge: string;
  route: string;
}

interface RawRow {
  id: string | number;
  title: string;
  subtitle?: string | null;
  badge?: string | null;
}

interface ProductRow extends RawRow {
  brand?: string | null;
  series?: string | null;
  price?: number | null;
}

interface CommunityRow extends RawRow {
  content_type?: string | null;
}

const COMMUNITY_TYPE_LABELS: Record<string, string> = {
  video: '视频',
  article: '长文',
  note: '笔记',
};

export const formatCommunityType = (value?: string | null) => (
  COMMUNITY_TYPE_LABELS[value ?? ''] ?? '帖子'
);

export const formatSearchPrice = (value?: number | null) => {
  const price = Number(value);
  return Number.isFinite(price) && price > 0 ? `¥${Math.round(price)}` : '价格待核验';
};

export const formatProductSubtitle = (brand?: string | null, series?: string | null) => (
  [brand, series].map((value) => value?.trim()).filter(Boolean).join(' · ')
);

const HOT_SEARCHES = ['今晚空场', '天斧 99', '石宇奇', '全英公开赛', '杀球步法', '双打轮转'];
const QUERY_ALIASES: Record<string, string> = {
  '今晚空场': '空场',
  '天斧 99': '天斧',
  '天斧99': '天斧',
  '石宇奇': 'SHI Yu Qi',
  '全英公开赛': '全英',
  '杀球步法': '步法',
};

export interface SearchResponse {
  query: string;
  total: number;
  groups: Array<{ key: string; label: string; items: SearchItem[] }>;
  hot: string[];
}

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);
  constructor(private readonly db: DatabaseService) {}

  private pattern(query: string) {
    return `%${query.replace(/[\\%_]/g, (value) => `\\${value}`)}%`;
  }

  private toItems(rows: RawRow[], kind: SearchKind, route: string): SearchItem[] {
    return rows.map((row) => ({
      id: String(row.id),
      kind,
      title: row.title,
      subtitle: row.subtitle ?? '',
      badge: row.badge ?? '',
      route: `${route}?id=${encodeURIComponent(String(row.id))}`,
    }));
  }

  async search(rawQuery?: string): Promise<SearchResponse> {
    const query = (rawQuery ?? '').trim().slice(0, 40);
    const searchableQuery = QUERY_ALIASES[query] ?? query;

    // 先做关键词匹配
    let result = this.doSearch(query, searchableQuery);
    
    // 无结果时调用 DeepSeek V4 做语义扩展
    if (result.total === 0 && query.length > 0) {
      const expanded = await this.expandWithLLM(query);
      if (expanded) {
        this.logger.log(`LLM扩展: "${query}" → "${expanded}"`);
        result = this.doSearch(query, expanded);
        result.query = query; // 保持原始查询词
      }
    }
    return result;
  }

  private doSearch(query: string, searchableQuery: string): SearchResponse {
    const like = this.pattern(searchableQuery);
    const hasQuery = query.length > 0;
    const predicate = hasQuery ? 'LIKE ? ESCAPE \'\\\'' : 'IS NOT NULL';
    const params = hasQuery ? [like, like] : [];
    const venueParams = hasQuery ? [like, like, like] : [];

    const venues = this.db.all<RawRow>(
      'badminton',
      `SELECT id, name AS title,
        printf('%.1fkm · ¥%d/小时 · %.1f分', distance_km, price_per_hour, rating) AS subtitle,
        COALESCE(open_slot, '查看档期') AS badge
       FROM venue_court
       WHERE distance_km IS NOT NULL
         AND rating IS NOT NULL
         AND (name ${predicate} OR tags ${predicate} OR open_slot ${predicate})
       ORDER BY rating DESC LIMIT 5`,
      venueParams,
    );

    const players = this.db.all<RawRow>(
      'badminton',
      `SELECT id, name AS title,
        CASE WHEN player_type = 'pro'
          THEN COALESCE(country, '') || ' · BWF ' || COALESCE(bwf_category, '')
          ELSE COALESCE(play_style, '业余球员') || ' · ' || match_count || ' 场'
        END AS subtitle,
        CASE WHEN player_type = 'pro' THEN 'BWF #' || COALESCE(bwf_rank, '-') ELSE 'Elo ' || elo END AS badge
       FROM player
       WHERE name ${predicate} OR play_style ${predicate}
       ORDER BY CASE WHEN player_type = 'pro' THEN bwf_rank ELSE -elo END ASC LIMIT 5`,
      params,
    );

    const events = this.db.all<RawRow>(
      'feed',
      `SELECT tid AS id, name AS title,
        COALESCE(level, series_name) || ' · ' || COALESCE(location, year) AS subtitle,
        COALESCE(date_start, CAST(year AS TEXT)) AS badge
       FROM tour_event
       WHERE name ${predicate} OR series_name ${predicate}
       ORDER BY year DESC, tid DESC LIMIT 5`,
      params,
    );

    const coaching = this.db.all<RawRow>(
      'feed',
      `SELECT id, title,
        COALESCE(coach, '羽球教练') || ' · ' || COALESCE(level, '全部难度') AS subtitle,
        COALESCE(category, '教学') AS badge
       FROM coaching_video
       WHERE title ${predicate} OR tags ${predicate}
       ORDER BY id DESC LIMIT 5`,
      params,
    );

    const communityRows = this.db.all<CommunityRow>(
      'feed',
      `SELECT id, title,
        author_name || ' · ' || section AS subtitle,
        content_type
       FROM community_post
       WHERE title ${predicate} OR body ${predicate}
       ORDER BY created_ts DESC LIMIT 5`,
      params,
    );
    const community = communityRows.map((row) => ({
      ...row,
      badge: formatCommunityType(row.content_type),
    }));

    const productTables = ['shop_racket', 'shop_shoe', 'shop_apparel', 'shop_shuttle', 'shop_string'];
    const products: RawRow[] = [];
    for (const table of productTables) {
      if (products.length >= 5) break;
      const rows = this.db.all<ProductRow>(
        'feed',
        `SELECT id, name AS title,
          brand, series, price
         FROM ${table}
         WHERE name ${predicate} OR brand ${predicate}
         ORDER BY COALESCE(sales, 0) DESC LIMIT ?`,
        [...params, 5 - products.length],
      );
      products.push(...rows.map((row) => ({
        ...row,
        subtitle: formatProductSubtitle(row.brand, row.series),
        badge: formatSearchPrice(row.price),
      })));
    }

    const groups = [
      { key: 'venue', label: '场馆', items: this.toItems(venues, 'venue', '/pages/venue/index') },
      { key: 'event', label: '赛事', items: this.toItems(events, 'event', '/pages/tournament/index') },
      { key: 'product', label: '装备', items: this.toItems(products, 'product', '/pages/shop/index') },
      { key: 'player', label: '球员', items: this.toItems(players, 'player', '/pages/rank/index') },
      { key: 'coaching', label: '教学', items: this.toItems(coaching, 'coaching', '/pages/coaching/index') },
      { key: 'community', label: '论坛', items: this.toItems(community, 'community', '/pages/community/index') },
    ];

    return {
      query,
      total: groups.reduce((sum, group) => sum + group.items.length, 0),
      groups,
      hot: HOT_SEARCHES,
    };
  }

  /** DeepSeek V4 语义扩展：模糊查询词 → 数据库内存在的关键词 */
  private async expandWithLLM(query: string): Promise<string | null> {
    const key = process.env.DEEPSEEK_API_KEY || 'sk-6214748f839b44369b6a04205a326dc4';
    const base = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1';
    const model = process.env.DEEPSEEK_MODEL || 'deepseek-v4-flash';

    try {
      const resp = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: '你是羽毛球领域搜索助手。用户输入模糊查询词，你输出1-3个最可能匹配的精确关键词，用空格分隔。只输出关键词，不要解释。' },
            { role: 'user', content: `用户搜索: "${query}"。请输出可能匹配的羽毛球相关关键词。` },
          ],
          temperature: 0.3,
          max_tokens: 50,
        }),
      });
      if (!resp.ok) return null;
      const data = await resp.json() as { choices: { message: { content: string } }[] };
      return data.choices[0].message.content.trim();
    } catch (err) {
      this.logger.warn(`LLM扩展失败: ${(err as Error).message}`);
      return null;
    }
  }
}
