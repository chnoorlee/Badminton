
import { Injectable } from '@nestjs/common';

const CATALOG = {
  racket: { label: '球拍', count: 166 },
  shoe: { label: '球鞋', count: 59 },
  apparel: { label: '服装', count: 96 },
  shuttle: { label: '羽毛球', count: 24 },
  string: { label: '球线', count: 17 },
  bag: { label: '球包', count: 29 },
  accessory: { label: '配件', count: 127 },
  equipment: { label: '器材', count: 37 },
};

const ITEMS: Record<string, Array<Record<string, unknown>>> = {
  racket: [
    { id: 1, name: '天斧 99 Pro', brand: 'YONEX', price: 1380, play_style: '进攻型', weight_class: '4U', image_url: '' },
    { id: 2, name: '天斧 100ZZ', brand: 'YONEX', price: 1680, play_style: '进攻型', weight_class: '3U', image_url: '' },
    { id: 3, name: '雷霆 80', brand: '李宁', price: 1280, play_style: '全面型', weight_class: '4U', image_url: '' },
    { id: 4, name: 'TK-F 隼', brand: 'VICTOR', price: 1180, play_style: '进攻型', weight_class: '4U', image_url: '' },
    { id: 5, name: 'Kumpoo 2300', brand: 'KUMPOO', price: 680, play_style: '防守型', weight_class: '4U', image_url: '' },
  ],
  shoe: [
    { id: 1, name: '65Z3', brand: 'YONEX', price: 890, court_type: '室内', level: '专业' },
    { id: 2, name: 'A970', brand: 'VICTOR', price: 750, court_type: '室内', level: '进阶级' },
  ],
  shuttle: [
    { id: 1, name: 'AS-50', brand: 'YONEX', price: 280, feather: '鹅毛', speed: '77', grade: '比赛级' },
    { id: 2, name: '金威肯', brand: 'VICTOR', price: 150, feather: '鹅毛', speed: '77', grade: '训练级' },
  ],
};

@Injectable()
export class ShoppingService {
  catalog() {
    return Object.entries(CATALOG).map(([key, val]) => ({ key, ...val }));
  }

  listItems(category: string, brand?: string) {
    const items = ITEMS[category] ?? [];
    return brand ? items.filter((i) => i.brand === brand) : items;
  }

  getItem(category: string, id: number) {
    return (ITEMS[category] ?? []).find((i) => i.id === id) ?? null;
  }
}
