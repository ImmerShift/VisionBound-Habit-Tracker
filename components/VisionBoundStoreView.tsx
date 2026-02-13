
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

// Mock Data for VisionBound Materials (Real Purchases)
const MATERIALS_CATALOG = [
  { id: 201, title: 'VB Hot Tip Cards (Service Deck)', price: 29.95, type: 'real', icon: 'layers', desc: 'The classic 33-card deck for service excellence.' },
  { id: 202, title: 'Customers Only Want Two Things (Book)', price: 19.95, type: 'real', icon: 'book', desc: 'Bestselling book on the core philosophy of VisionBound.' },
  { id: 203, title: 'Leadership Pillar Cards', price: 29.95, type: 'real', icon: 'layers', desc: 'Master the 5 pillars of transformational leadership.' },
  { id: 204, title: 'Service Recovery Brochure Pack', price: 45.00, type: 'real', icon: 'file', desc: '50-pack of tri-fold guides for the L.A.S.T. protocol.' },
];

const VisionBoundStoreView: React.FC = () => {
  const handleBuyMaterial = (title: string) => {
      // Mock external navigation
      window.open('https://visionbound.com/store', '_blank');
  };

  // Helper to render dynamic icon
  const renderIcon = (iconName: string, className: string) => {
    const props = { className };
    switch (iconName) {
      case 'book': return <Book {...props} />;
      case 'file': return <FileText {...props} />;
      case 'layers': return <Layers {...props} />;
      default: return <ShoppingBag {...props} />;
    }
  };

  return (
    <div className="min-h-full pb-20">
      
      {/* --- HEADER --- */}
      <div className="flex justify-between items-end mb-8 px-4 md:px-0">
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-4 md:px-0">
        {MATERIALS_CATALOG.map((item) => (
            <motion.div
                layout
                key={item.id}
                className="bg-white p-0 rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-lg transition-all flex flex-col"
            >
                <div className="h-40 bg-slate-100 flex items-center justify-center relative">
                        <div className="absolute inset-0 bg-noise opacity-50 mix-blend-overlay" />
                        <div className="w-16 h-16 bg-white rounded-xl shadow-sm flex items-center justify-center">
                            {renderIcon(item.icon, "w-8 h-8 text-slate-700")}
                        </div>
                </div>
                
                <div className="p-5 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                            <h3 className="font-bold text-slate-800 text-base leading-tight">{item.title}</h3>
                            <span className="font-black text-lg text-[#192f61]">${item.price}</span>
                    </div>
                    <p className="text-sm text-slate-500 mb-6 flex-1">{item.desc}</p>
                    
                    <button 
                        onClick={() => handleBuyMaterial(item.title)}
                        className="w-full py-3 border-2 border-[#192f61] text-[#192f61] rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#192f61] hover:text-white transition-all group"
                    >
                        <span>Buy Now</span>
                        <ExternalLink size={16} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </motion.div>
        ))}
        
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
