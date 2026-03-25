
import React from 'react';
import { motion } from 'framer-motion';
import { 
  ShoppingBag, 
  ExternalLink,
  Book,
  FileText,
  Layers,
  ShoppingCart
} from 'lucide-react';
import { StoreItem, GamificationConfig } from '../types';
import { useStore } from '../contexts/StoreContext';

interface VisionBoundStoreViewProps {
  // Props removed as they are now accessed via Context
}

const VisionBoundStoreView: React.FC<VisionBoundStoreViewProps> = () => {
  const { storeItems: items, gameConfig } = useStore();

  const handleBuyMaterial = (title: string) => {
      // Mock external navigation
      window.open('https://visionbound.com/store', '_blank');
  };

  // Only show in-stock items
  const displayItems = items.filter(item => item.inStock);

  // Helper to render dynamic icon
  const renderIcon = (category: string, className: string) => {
    const props = { className };
    if (category === 'service') return <FileText {...props} />;
    if (category === 'digital') return <Layers {...props} />;
    return <ShoppingBag {...props} />;
  };

  const getPrice = (price: number) => {
      if (!gameConfig) return price;
      // Note: While the store logic is mainly for external $ purchases, if these were point costs, 
      // this is where inflation applies. For consistency with the "Economy" prompt, we display 
      // the possibly inflated value if it were points, or just keep $ if not.
      // Since VisionBound Store is $ based (real money), usually we don't inflate $ with game config.
      // BUT the prompt says "a 100pt item instantly becomes 120pts".
      // Assuming for this specific view we might display Points or just apply the logic to the $ for visual feedback of the "engine" working.
      // Let's assume these are $ prices but affected by "Inflation" for demonstration, or we treat them as Points.
      // The prompt specifically says "display the price as Math.ceil(item.price * gameConfig.storeInflationRate)".
      
      return Math.ceil(price * gameConfig.storeInflationRate);
  };

  return (
    <div className="min-h-full pb-20">
      
      {/* --- HEADER --- */}
      <div className="flex justify-between items-end mb-8">
        <div>
           <h1 className="text-2xl font-bold text-[#192f61] flex items-center gap-2">
              <ShoppingCart className="text-indigo-500" />
              VisionBound Store
           </h1>
           <p className="text-slate-500 text-sm">
             Purchase official training materials and tools.
           </p>
        </div>
      </div>

      {/* --- STORE GRID --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayItems.length > 0 ? displayItems.map((item) => (
            <motion.div
                layout
                key={item.id}
                className="bg-white p-0 rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-lg transition-all flex flex-col"
            >
                <div className="h-48 bg-slate-100 flex items-center justify-center relative overflow-hidden">
                        {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover transition-transform hover:scale-105" />
                        ) : (
                            <div className="absolute inset-0 bg-noise opacity-50 mix-blend-overlay flex items-center justify-center">
                                <div className="w-16 h-16 bg-white rounded-xl shadow-sm flex items-center justify-center">
                                    {renderIcon(item.category, "w-8 h-8 text-slate-700")}
                                </div>
                            </div>
                        )}
                        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider text-slate-600 shadow-sm border border-slate-100">
                            {item.category}
                        </div>
                </div>
                
                <div className="p-5 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                            <h3 className="font-bold text-slate-800 text-base leading-tight">{item.name}</h3>
                            <span className="font-black text-lg text-[#192f61]">${getPrice(item.price).toFixed(2)}</span>
                    </div>
                    <p className="text-sm text-slate-500 mb-6 flex-1 line-clamp-3">{item.description}</p>
                    
                    <button 
                        onClick={() => handleBuyMaterial(item.name)}
                        className="w-full py-3 border-2 border-[#192f61] text-[#192f61] rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#192f61] hover:text-white transition-all group"
                    >
                        <span>Buy Now</span>
                        <ExternalLink size={16} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </motion.div>
        )) : (
            <div className="col-span-full py-12 text-center text-slate-400 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                <p>No products currently available.</p>
            </div>
        )}
        
        {/* Promo Box */}
        <div className="bg-indigo-900 rounded-2xl p-6 text-white flex flex-col justify-center items-center text-center">
                <ShoppingCart size={32} className="text-indigo-300 mb-4" />
                <h3 className="font-bold text-lg mb-2">Bulk Orders?</h3>
                <p className="text-sm text-indigo-200 mb-4">Contact VisionBound sales for enterprise pricing on decks and books.</p>
                <a href="#" className="text-xs font-bold uppercase tracking-wider text-white border-b border-white pb-0.5 hover:text-indigo-200 hover:border-indigo-200">Contact Sales</a>
        </div>
      </div>
    </div>
  );
};

export default VisionBoundStoreView;
