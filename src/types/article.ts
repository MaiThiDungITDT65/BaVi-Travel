import type { AssetPath, IsoDateString } from './common';
import type { DestinationId } from './destination';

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

export interface ArticleListItem {
  label?: string;
  text: string;
}

export type ArticleBlock =
  | { type: 'heading'; id: string; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: ArticleListItem[] }
  | {
      type: 'figure';
      slotId: string;
      alt: string;
      caption: string;
      mood?: 'forest' | 'heritage' | 'tea' | 'lake' | 'craft' | 'news';
    }
  | { type: 'video'; slotId: string; title: string; caption: string; actionLabel?: string }
  | { type: 'quote'; text: string; attribution?: string };

export interface Article {
  id: ArticleId;
  slug: string;
  title: string;
  body: string[];
  lead?: string[];
  blocks?: ArticleBlock[];
  date?: IsoDateString | string;
  category?: ArticleCategory | string;
  excerpt?: string;
  image_url?: AssetPath;
  coverSlotId?: string;
  media?: ArticleMediaRef;
  relatedDestinationIds?: DestinationId[];
  featured?: boolean;
  sourceNote?: string;
}
