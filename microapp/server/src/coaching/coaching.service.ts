
import { Injectable } from '@nestjs/common';

const VIDEOS = [
  { id: 1, title: '正手高远球基础', category: '高远球', level: '初级', coach: '张教练', cover_url: '', duration_s: 180, tags: '基础,高远球' },
  { id: 2, title: '反手挑球技巧', category: '挑球', level: '中级', coach: '李教练', cover_url: '', duration_s: 240, tags: '反手,挑球' },
  { id: 3, title: '杀球上网衔接', category: '杀球', level: '高级', coach: '王教练', cover_url: '', duration_s: 300, tags: '杀球,上网,衔接' },
  { id: 4, title: '网前搓球', category: '网前', level: '中级', coach: '张教练', cover_url: '', duration_s: 150, tags: '网前,搓球' },
  { id: 5, title: '双打轮转配合', category: '战术', level: '高级', coach: '王教练', cover_url: '', duration_s: 360, tags: '双打,轮转,战术' },
  { id: 6, title: '步法基础训练', category: '步法', level: '初级', coach: '李教练', cover_url: '', duration_s: 200, tags: '步法,基础' },
];

@Injectable()
export class CoachingService {
  taxonomy() {
    const cats = [...new Set(VIDEOS.map((v) => v.category))];
    const levels = [...new Set(VIDEOS.map((v) => v.level))];
    const counts: Record<string, number> = {};
    cats.forEach((c) => { counts[c] = VIDEOS.filter((v) => v.category === c).length; });
    return { categories: cats, levels, counts };
  }

  listVideos(category?: string, level?: string) {
    return VIDEOS.filter((v) =>
      (!category || v.category === category) && (!level || v.level === level),
    );
  }
}
