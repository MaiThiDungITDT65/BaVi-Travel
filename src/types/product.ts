import type { AssetPath, VndAmount } from './common';

export type ProductCategory = 'specialty' | 'agriculture' | 'craft' | 'souvenir';

export interface Supplier {
  id: string;
  name: string;
  address?: string;
  contactNote?: string;
}

export type ProductAvailabilityMode = 'purchasable' | 'contact' | 'showcase';

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory | string;
  price: VndAmount | null;
  stock: number;
  availabilityMode?: ProductAvailabilityMode;
  image_url?: AssetPath;
  imageObjectPosition?: string;
  gallery?: AssetPath[];
  producer?: string;
  supplierId?: string;
  sourceCredit?: string;
  rightsStatus?: 'client-provided' | 'rights-pending';
  description?: string;
  ingredients?: string;
  packaging?: string;
  weight?: string;
  storageGuide?: string;
  certification?: string;
  featured?: boolean;
  isSimulation?: boolean;
}
