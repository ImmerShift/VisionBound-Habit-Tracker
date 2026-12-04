
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, CreditCard, Building, ShieldCheck, Mail, Phone, Calendar } from 'lucide-react';
import { UserStats } from '../types';
import { useDialog } from '../helpers/useDialog';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserStats;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, user }) => {
  const [activeTab, setActiveTab] = useState<'account' | 'subscription' | 'billing'>('account');
  const dialogRef = useDialog(isOpen, onClose);

  // Mock Payment History
  const paymentHistory = [
    { date: 'Oct 01, 2023', amount: '$0.00', status: 'Paid by Organization', invoice: 'INV-001' },
    { date: 'Sep 01, 2023', amount: '$0.00', status: 'Paid by Organization', invoice: 'INV-002' },
    { date: 'Aug 01, 2023', amount: '$0.00', status: 'Paid by Organization', invoice: 'INV-003' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          
          <motion.div
            ref={dialogRef}
            role="dialog" aria-modal="true" tabIndex={-1}
            aria-labelledby="settings-title"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="focus:outline-none relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 id="settings-title" className="text-xl font-bold text-[#192f61]">Account Settings</h2>
              <button 
                onClick={onClose}
                className="p-2 bg-white text-slate-400 hover:text-slate-600 rounded-full border border-slate-200 hover:bg-slate-50 transition-colors"
               aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
                {/* Sidebar Navigation */}
                <div className="w-1/3 bg-slate-50 p-4 border-r border-slate-100 hidden md:block">
                    <div className="space-y-1">
                        <button 
                            onClick={() => setActiveTab('account')}
                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-bold transition-colors ${activeTab === 'account' ? 'bg-white text-[#192f61] shadow-sm' : 'text-slate-500 hover:bg-slate-100'}`}
                        >
                            <User size={16} />
                            Contact Info
                        </button>
                        <button 
                            onClick={() => setActiveTab('subscription')}
                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-bold transition-colors ${activeTab === 'subscription' ? 'bg-white text-[#192f61] shadow-sm' : 'text-slate-500 hover:bg-slate-100'}`}
                        >
                            <ShieldCheck size={16} />
                            Subscription
                        </button>
                        <button 
                            onClick={() => setActiveTab('billing')}
                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-bold transition-colors ${activeTab === 'billing' ? 'bg-white text-[#192f61] shadow-sm' : 'text-slate-500 hover:bg-slate-100'}`}
                        >
                            <CreditCard size={16} />
                            Billing & History
                        </button>
                    </div>
                </div>

                {/* Mobile Tabs */}
                <div className="md:hidden flex border-b border-slate-100">
                    <button onClick={() => setActiveTab('account')} className={`flex-1 py-3 text-xs font-bold ${activeTab === 'account' ? 'text-[#192f61] border-b-2 border-[#192f61]' : 'text-slate-400'}`}>Account</button>
                    <button onClick={() => setActiveTab('subscription')} className={`flex-1 py-3 text-xs font-bold ${activeTab === 'subscription' ? 'text-[#192f61] border-b-2 border-[#192f61]' : 'text-slate-400'}`}>Plan</button>
                    <button onClick={() => setActiveTab('billing')} className={`flex-1 py-3 text-xs font-bold ${activeTab === 'billing' ? 'text-[#192f61] border-b-2 border-[#192f61]' : 'text-slate-400'}`}>Billing</button>
                </div>

                {/* Content Area */}
                <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
                    
                    {/* ACCOUNT TAB */}
                    {activeTab === 'account' && (
                        <div className="space-y-6">
                            <div>
                                <h3 className="text-lg font-bold text-slate-800 mb-4">Personal Information</h3>
                                <div className="grid grid-cols-1 gap-4">
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Full Name</label>
                                        <input type="text" defaultValue={user.name} className="w-full mt-1 p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-[#192f61] outline-none" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Email Address</label>
                                        <div className="relative">
                                            <input type="email" defaultValue={user.email} className="w-full mt-1 p-3 pl-10 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-[#192f61] outline-none" />
                                            <Mail size={16} className="absolute left-3 top-4 text-slate-400" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Phone Number</label>
                                        <div className="relative">
                                            <input type="tel" placeholder="+62 812..." className="w-full mt-1 p-3 pl-10 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-[#192f61] outline-none" />
                                            <Phone size={16} className="absolute left-3 top-4 text-slate-400" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="pt-4 border-t border-slate-100">
                                <button className="px-6 py-3 bg-[#192f61] text-white rounded-xl font-bold text-sm shadow-lg hover:bg-[#122247]">Save Changes</button>
                            </div>
                        </div>
                    )}

                    {/* SUBSCRIPTION TAB */}
                    {activeTab === 'subscription' && (
                        <div className="space-y-6">
                            <div className="bg-[#192f61] rounded-2xl p-6 text-white relative overflow-hidden">
                                <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10" />
                                <div className="relative z-10">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <p className="text-indigo-200 text-xs font-bold uppercase tracking-wide mb-1">Current Plan</p>
                                            <h3 className="text-2xl font-bold">{user.subscription.plan}</h3>
                                        </div>
                                        <span className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded">Active</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-indigo-100">
                                        <Building size={16} />
                                        <span>License paid by <strong>{user.subscription.payer}</strong></span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-indigo-100 mt-1">
                                        <Calendar size={16} />
                                        <span>Renews on {user.subscription.renewalDate}</span>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h4 className="font-bold text-slate-800 mb-2">License Details</h4>
                                <p className="text-sm text-slate-500 leading-relaxed">
                                    Your license is managed by your organization administrator at {user.subscription.payer}. 
                                    You have full access to the Daily Focus, Tribe Feed, and standard VisionBound content library.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* BILLING TAB */}
                    {activeTab === 'billing' && (
                        <div className="space-y-6">
                            <div>
                                <h3 className="text-lg font-bold text-slate-800 mb-4">Payment Methods</h3>
                                <div className="p-4 border border-slate-200 rounded-xl flex items-center justify-between bg-slate-50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-6 bg-slate-300 rounded flex items-center justify-center text-[10px] font-bold text-slate-600">N/A</div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-700">Organization Managed</p>
                                            <p className="text-xs text-slate-400">No personal card required</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-lg font-bold text-slate-800 mb-4">Payment History</h3>
                                <div className="border border-slate-200 rounded-xl overflow-hidden">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-slate-50 border-b border-slate-200">
                                            <tr>
                                                <th className="px-4 py-3 font-bold text-slate-500">Date</th>
                                                <th className="px-4 py-3 font-bold text-slate-500">Description</th>
                                                <th className="px-4 py-3 font-bold text-slate-500 text-right">Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {paymentHistory.map((item, index) => (
                                                <tr key={index}>
                                                    <td className="px-4 py-3 text-slate-600">{item.date}</td>
                                                    <td className="px-4 py-3 text-slate-600">
                                                        <div>{item.status}</div>
                                                        <div className="text-xs text-slate-400">{item.invoice}</div>
                                                    </td>
                                                    <td className="px-4 py-3 text-slate-800 font-bold text-right">{item.amount}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SettingsModal;
