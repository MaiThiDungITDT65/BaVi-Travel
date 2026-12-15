import { create } from 'zustand';

// UI bridge only. Developer B connects these to the canonical stores;
// never persist a second balance, favorites count, or cart count here.
interface Bridge {
  displayName: string | null;
  cartCount: number;
  greenCoins: number;
  favoritesCount: number;
  sync: (
    state: Partial<Pick<Bridge, 'displayName' | 'cartCount' | 'greenCoins' | 'favoritesCount'>>,
  ) => void;
}

export const useHeaderBridge = create<Bridge>((set) => ({
  displayName: null,
  cartCount: 0,
  greenCoins: 0,
  favoritesCount: 0,
  sync: (state) => set(state),
}));
