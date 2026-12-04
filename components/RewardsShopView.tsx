
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingBag, 
  Coffee, 
  Crown, 
  Ticket,
  Car,
  Clock,
  Gift,
  CheckCircle2,
  Mail
} from 'lucide-react';
import { Reward, ShopConfig } from '../types';
import { useStore } from '../contexts/StoreContext';
import { useUserActivity } from '../contexts/UserActivityContext';
import { useAuth } from '../contexts/AuthContext';

interface RewardsShopViewProps {
  // Props removed as they are now accessed via Context
}

const RewardsShopView: React.FC<RewardsShopViewProps> = () => {
  const { shopConfig: config, updateShopConfig: onUpdateConfig, rewardsInventory: inventory, setRewardsInventory: onUpdateInventory } = useStore();
  const { userXP: xp, addXP } = useUserActivity();
  const { user } = useAuth();
  const userRole = user?.role || 'user';

  const [redeemStatus, setRedeemStatus] = useState<'idle' | 'success'>('idle');
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [mailtoLink, setMailtoLink] = useState('');

  const emails = config.adminEmails || [];
  const canRequest = emails.length > 0;
  const recipients = emails.length === 1 ? emails[0] : `${emails.length} admins`;

  // The request reaches HR as an email the employee sends from their own mail app.
  // ponytail: email until Phase 1 adds a redeem_reward() database function that checks
  // the balance, takes the XP and keeps a record in one step.
  const handleRedeem = (reward: Reward) => {
    if (xp < reward.cost || !canRequest) return;
    const subject = `Reward request: ${reward.title}`;
    const body = [
      'Hi,',
      '',
      `I'd like to redeem "${reward.title}" (${reward.cost} XP) from the ${config.companyName} rewards shop.`,
      '',
      `Name: ${user?.name ?? ''}`,
      `Email: ${user?.email ?? ''}`,
      `Date: ${new Date().toLocaleDateString()}`,
      '',
      'Thank you.',
    ].join('\n');
    const link = `mailto:${emails.map(encodeURIComponent).join(',')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = link;
    addXP(-reward.cost);
    setMailtoLink(link);
    setSelectedReward(reward);
    setRedeemStatus('success');
    setTimeout(() => {
      setRedeemStatus('idle');
      setSelectedReward(null);
    }, 10000);
  };

  const renderIcon = (iconName: string) => {
    const props = { size: 24, className: "text-indigo-600" };
    switch (iconName) {
      case 'coffee': return <Coffee {...props} />;
      case 'crown': return <Crown {...props} />;
      case 'car': return <Car {...props} />;
      case 'clock': return <Clock {...props} />;
      case 'ticket': return <Ticket {...props} />;
      default: return <Gift {...props} />;
    }
  };

  if (!config.isActive && userRole !== 'manager') {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
          <ShoppingBag size={32} className="text-slate-400" />
        </div>
        <h2 className="text-xl font-bold text-slate-700">Rewards Shop Closed</h2>
        <p className="text-slate-500 mt-2">The company rewards shop is currently not active.</p>
      </div>
    );
  }

  return (
    <div className="min-h-full pb-20">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
            <h1 className="text-2xl font-bold text-[#192f61] flex items-center gap-2">
                <ShoppingBag className="text-indigo-500" />
                Rewards Shop
            </h1>
            <p className="text-slate-500 text-sm">Redeem your hard-earned XP for real rewards.</p>
            </div>
            
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-2xl shadow-lg flex items-center gap-3">
            <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider opacity-80">Your Balance</p>
                <p className="text-2xl font-black">{xp} XP</p>
            </div>
            <Crown size={28} className="text-yellow-400 fill-yellow-400" />
            </div>
        </div>

        {!canRequest && (
            <p role="status" className="mb-6 p-4 rounded-xl bg-amber-50 text-amber-800 text-sm">
                Rewards can't be requested yet: no HR email is set up. Ask your manager to add one.
            </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {inventory.map((reward) => (
            <motion.div 
                key={reward.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`bg-white rounded-2xl p-0 shadow-sm border border-slate-100 flex flex-col items-center text-center relative overflow-hidden group hover:shadow-lg transition-all ${xp < reward.cost ? 'opacity-60 grayscale' : ''}`}
            >
                {/* Image or Icon Area - Flexible Height */}
                <div className="w-full h-40 bg-slate-50 relative overflow-hidden flex items-center justify-center">
                    {reward.imageUrl ? (
                        <img src={reward.imageUrl} alt={reward.title} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                            {renderIcon(reward.icon)}
                        </div>
                    )}
                    {reward.type === 'digital' && (
                        <div className="absolute top-3 right-3 bg-purple-100 text-purple-700 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wide">
                            Digital
                        </div>
                    )}
                </div>
                
                <div className="p-5 w-full flex-1 flex flex-col">
                    <h3 className="font-bold text-slate-800 text-lg mb-1">{reward.title}</h3>
                    <p className="text-xs text-slate-400 mb-4">{reward.type === 'real' ? 'Physical Item' : 'Digital Perk'}</p>

                    <div className="mt-auto w-full">
                        <button
                        onClick={() => handleRedeem(reward)}
                        disabled={xp < reward.cost || !canRequest}
                        className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                            xp >= reward.cost && canRequest
                            ? 'bg-[#192f61] text-white hover:bg-[#122247] shadow-lg shadow-indigo-200' 
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                        >
                        <span>{reward.cost} XP</span>
                        </button>
                    </div>
                </div>
            </motion.div>
            ))}
        </div>

        <AnimatePresence>
            {redeemStatus === 'success' && selectedReward && (
            <motion.div 
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 50 }}
                className="fixed bottom-8 left-0 right-0 mx-auto w-[90%] max-w-md bg-green-600 text-white p-4 rounded-2xl shadow-2xl z-50"
            >
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-green-500 rounded-full">
                        <CheckCircle2 size={24} />
                    </div>
                    <div>
                        <p className="font-bold text-lg mb-1">One more step: send the email</p>
                        <p className="text-sm opacity-90 mb-2">
                            You spent {selectedReward.cost} XP on <strong>{selectedReward.title}</strong>.
                            Your email app opened with the request to {recipients}. HR hears about it once you send it.
                        </p>
                        <a href={mailtoLink} className="bg-green-700/50 p-2 rounded-lg text-xs inline-flex items-center gap-2 mt-2 underline">
                            <Mail size={14} />
                            Email didn't open? Open it again
                        </a>
                    </div>
                </div>
            </motion.div>
            )}
        </AnimatePresence>
    </div>
  );
};

export default RewardsShopView;
