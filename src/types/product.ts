import type { AssetPath, VndAmount } from './common';

export type ProductCategory = 'specialty' | 'agriculture' | 'craft' | 'souvenir';

export interface Supplier {
  id: string;
  name: string;
  address?: string;
  contactNote?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory | string;
  price: VndAmount;
  stock: number;
  image_url?: AssetPath;
  gallery?: AssetPath[];
  producer?: string;
  supplierId?: string;
  description?: string;
  ingredients?: string;
  packaging?: string;
  weight?: string;
  storageGuide?: string;
  certification?: string;
  featured?: boolean;
  isSimulation?: boolean;
}
