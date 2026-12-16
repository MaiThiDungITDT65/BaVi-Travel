import type { AssetPath, IsoDateString } from './common';

export type ArticleId = 'bai-1' | 'bai-2' | 'bai-3' | 'bai-4' | 'bai-5' | string;

export type ArticleCategory =
  | 'Thiên nhiên & Trải nghiệm'
  | 'Tin tức du lịch'
  | 'Đời sống & Cộng đồng'
  | 'Du lịch & Phát triển'
  | 'Văn hóa & Lễ hội';

export interface ArticleMediaRef {
  cover?: AssetPath;
  gallery?: Array<{ path?: AssetPath; caption: string; alt: string }>;
  documentarySlot?: AssetPath;
}

export interface Article {
  id: ArticleId;
  slug: string;
  title: string;
  body: string[];
  date?: IsoDateString | string;
  category?: ArticleCategory | string;
  excerpt?: string;
  image_url?: AssetPath;
  media?: ArticleMediaRef;
  sourceNote?: string;
}
