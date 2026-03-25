import React, { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react';
import { StoreItem, Reward, ShopConfig, GamificationConfig, CardData } from '../types';
import { UNIVERSAL_CARDS as INITIAL_CARDS } from '../data/cards';

interface StoreContextType {
  storeItems: StoreItem[];
  rewardsInventory: Reward[];
  shopConfig: ShopConfig;
  gameConfig: GamificationConfig;
  cards: CardData[];
  updateStoreItem: (id: string, updatedItem: Partial<StoreItem>) => void;
  setStoreItems: React.Dispatch<React.SetStateAction<StoreItem[]>>;
  redeemReward: (amount: number) => void;
  updateShopConfig: (config: Partial<ShopConfig>) => void;
  updateGameConfig: (config: Partial<GamificationConfig>) => void;
  setRewardsInventory: React.Dispatch<React.SetStateAction<Reward[]>>;
  setCards: React.Dispatch<React.SetStateAction<CardData[]>>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const INITIAL_STORE_ITEMS: StoreItem[] = [
  { 
    id: 'prod_1', 
    name: 'VisionBound Hoodie', 
    description: 'Premium cotton blend hoodie with embroidered logo.', 
    price: 49.99, 
    imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80', 
    category: 'physical', 
    inStock: true 
  },
  { 
    id: 'prod_2', 
    name: 'Consultation Credit', 
    description: '1-hour strategy session with a VisionBound expert.', 
    price: 150.00, 
    imageUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80', 
    category: 'service', 
    inStock: true 
  }
];

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [storeItems, setStoreItems] = useState<StoreItem[]>(INITIAL_STORE_ITEMS);
  const [rewardsInventory, setRewardsInventory] = useState<Reward[]>([
    { id: 1, title: 'Free Coffee', cost: 500, type: 'real', icon: 'coffee' },
    { id: 2, title: 'Golden Theme', cost: 1000, type: 'digital', icon: 'crown' },
    { id: 3, title: 'VIP Parking Spot', cost: 5000, type: 'real', icon: 'car' },
    { id: 4, title: 'Extra Day Off', cost: 10000, type: 'real', icon: 'clock' }
  ]);
  const [shopConfig, setShopConfig] = useState<ShopConfig>({
    isActive: true,
    companyName: 'Merusaka',
    adminEmails: ['hr.manager@merusaka.com']
  });
  const [gameConfig, setGameConfig] = useState<GamificationConfig>({
    pointsPerHabit: 10,
    pointsPerStreakBonus: 50,
    pointsPerPerfectDay: 100,
    storeInflationRate: 1.0,
  });
  const [cards, setCards] = useState<CardData[]>(INITIAL_CARDS);

  const updateStoreItem = useCallback((id: string, updatedItem: Partial<StoreItem>) => {
    setStoreItems(prev => prev.map(item => item.id === id ? { ...item, ...updatedItem } : item));
  }, []);

  const redeemReward = useCallback((amount: number) => {
    // This function will be used in conjunction with UserActivityContext's userXP
    // But for now, we just define it to be consumed by components
  }, []);

  const updateShopConfig = useCallback((config: Partial<ShopConfig>) => {
    setShopConfig(prev => ({ ...prev, ...config }));
  }, []);

  const updateGameConfig = useCallback((config: Partial<GamificationConfig>) => {
    setGameConfig(prev => ({ ...prev, ...config }));
  }, []);

  const value = useMemo(() => ({
    storeItems,
    rewardsInventory,
    shopConfig,
    gameConfig,
    cards,
    updateStoreItem,
    setStoreItems,
    redeemReward,
    updateShopConfig,
    updateGameConfig,
    setRewardsInventory,
    setCards
  }), [storeItems, rewardsInventory, shopConfig, gameConfig, cards, updateStoreItem, redeemReward, updateShopConfig, updateGameConfig]);

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
