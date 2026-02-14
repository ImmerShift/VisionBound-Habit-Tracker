
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, FileText, Calendar, Radio, Plus, Edit, Trash2, 
  CheckCircle2, XCircle, Search, ShieldAlert, Save, Video, 
  Lock, Unlock, ChevronRight, Activity, Clock
} from 'lucide-react';
import { CardData } from '../types';

interface SuperAdminDashboardProps {
  cards: CardData[];
  onUpdateCards: (cards: CardData[]) => void;
}

// --- MOCK DATA ---
const MOCK_CLIENTS = [
  { id: 1, name: 'Merusaka Nusa Dua', industry: 'Hospitality', users: 124, status: 'active', renewal: 'Dec 2026' },
  { id: 2, name: 'Siloam Hospitals', industry: 'Healthcare', users: 850, status: 'active', renewal: 'Oct 2026' },
  { id: 3, name: 'Atlas Beach Fest', industry: 'Hospitality', users: 45, status: 'suspended', renewal: 'Expired' },
  { id: 4, name: 'BCA Digital', industry: 'Corporate', users: 200, status: 'active', renewal: 'Jan 2027' },
];

const MOCK_SLOTS = [
  { id: 1, day: 'Friday', time: '09:00 AM', status: 'available' },
  { id: 2, day: 'Friday', time: '10:00 AM', status: 'booked' },
  { id: 3, day: 'Friday', time: '11:00 AM', status: 'available' },
  { id: 4, day: 'Friday', time: '01:00 PM', status: 'available' },
  { id: 5, day: 'Friday', time: '02:00 PM', status: 'closed' },
  { id: 6, day: 'Friday', time: '03:00 PM', status: 'available' },
];

const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({ cards, onUpdateCards }) => {
  const [activeTab, setActiveTab] = useState<'clients' | 'cms' | 'booking' | 'broadcast'>('clients');
  
  // Local State
  const [clients, setClients] = useState(MOCK_CLIENTS);
  const [slots, setSlots] = useState(MOCK_SLOTS);
  const [broadcastMsg, setBroadcastMsg] = useState('');
  
  // CMS State
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCard, setNewCard] = useState<Partial<CardData>>({ title: '', category: 'Foundation' });

  // --- HANDLERS ---

  const toggleClientStatus = (id: number) => {
    setClients(prev => prev.map(c => c.id === id ? { ...c, status: c.status === 'active' ? 'suspended' : 'active' } : c));
  };

  const toggleSlot = (id: number) => {
    setSlots(prev => prev.map(s => {
      if (s.id === id) {
        if (s.status === 'booked') return s;
        return { ...s, status: s.status === 'available' ? 'closed' : 'available' };
      }
      return s;
    }));
  };

  const handleBroadcast = () => {
    if (!broadcastMsg) return;
    alert(`Broadcast sent to ${clients.reduce((acc, c) => acc + c.users, 0)} users.`);
    setBroadcastMsg('');
  };

  const handleAddCard = () => {
    if (!newCard.title) return;
    const id = (cards.length + 1).toString();
    const card: CardData = {
        id,
        number: id.padStart(2, '0'),
        title: newCard.title,
        category: newCard.category || 'Foundation',
        color: 'bg-slate-900', // Default color
        description: 'New principle added via Superadmin.',
        prompt: 'Apply this new principle today.',
        quote: 'Service is a feeling.',
        author: 'VisionBound',
        icon: Activity,
        ...newCard
    } as CardData;

    onUpdateCards([...cards, card]);
    setIsAddingCard(false);
    setNewCard({ title: '', category: 'Foundation' });
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans p-6 md:p-10 -mx-4 -my-6 lg:-m-10">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 border-b border-slate-800 pb-6 gap-6">
        <div>
           <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-red-900/20 text-red-500 rounded-lg border border-red-900/50">
                  <ShieldAlert size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-black text-white tracking-tight">SUPERADMIN</h1>
                <p className="text-[10px] text-red-400 font-mono uppercase tracking-widest">System Control Console</p>
              </div>
           </div>
        </div>
        
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto max-w-full">
           {[
               { id: 'clients', icon: Users, label: 'Clients' },
               { id: 'cms', icon: FileText, label: 'Content CMS' },
               { id: 'booking', icon: Calendar, label: 'Booking' },
               { id: 'broadcast', icon: Radio, label: 'Broadcast' },
           ].map(tab => (
               <button
                 key={tab.id}
                 onClick={() => setActiveTab(tab.id as any)}
                 className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900'}`}
               >
                   <tab.icon size={16} />
                   {tab.label}
               </button>
           ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
            
            {/* --- CLIENTS TAB --- */}
            {activeTab === 'clients' && (
                <motion.div 
                    key="clients"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                >
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-900 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-800">
                                <tr>
                                    <th className="px-6 py-4">Client Name</th>
                                    <th className="px-6 py-4">Industry</th>
                                    <th className="px-6 py-4">Users</th>
                                    <th className="px-6 py-4">Renewal</th>
                                    <th className="px-6 py-4 text-center">Status</th>
                                    <th className="px-6 py-4 text-right">Action</th>
                                </div>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {clients.map(client => (
                                    <tr key={client.id} className="hover:bg-slate-900/50 transition-colors">
                                        <td className="px-6 py-4 font-bold text-white">{client.name}</td>
                                        <td className="px-6 py-4 text-slate-400">{client.industry}</td>
                                        <td className="px-6 py-4 font-mono text-slate-300">{client.users}</td>
                                        <td className="px-6 py-4 text-slate-400">{client.renewal}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${client.status === 'active' ? 'bg-green-900/20 text-green-500 border-green-900/50' : 'bg-red-900/20 text-red-500 border-red-900/50'}`}>
                                                {client.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button 
                                                onClick={() => toggleClientStatus(client.id)}
                                                className="text-slate-500 hover:text-white transition-colors"
                                            >
                                                {client.status === 'active' ? <Lock size={16} /> : <Unlock size={16} />}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            )}

            {/* --- CMS TAB --- */}
            {activeTab === 'cms' && (
                <motion.div 
                    key="cms"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                >
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-white">Content Library ({cards.length})</h2>
                        <button 
                            onClick={() => setIsAddingCard(!isAddingCard)}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors shadow-lg shadow-indigo-900/20"
                        >
                            <Plus size={16} /> Add New Card
                        </button>
                    </div>

                    {isAddingCard && (
                        <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="bg-slate-800/50 border border-slate-700 p-6 rounded-2xl mb-8"
                        >
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                 <div>
                                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Title</label>
                                     <input 
                                        type="text" 
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500"
                                        value={newCard.title}
                                        onChange={e => setNewCard({...newCard, title: e.target.value})}
                                     />
                                 </div>
                                 <div>
                                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                                     <select 
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500"
                                        value={newCard.category}
                                        onChange={e => setNewCard({...newCard, category: e.target.value})}
                                     >
                                         <option value="Foundation">Foundation</option>
                                         <option value="Interaction">Interaction</option>
                                         <option value="Empathy">Empathy</option>
                                         <option value="Culture">Culture</option>
                                     </select>
                                 </div>
                             </div>
                             <div>
                                 <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Video URL (Optional)</label>
                                 <input 
                                    type="text" 
                                    placeholder="https://vimeo.com/..."
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 mb-4"
                                 />
                             </div>
                             <div className="flex justify-end gap-2">
                                 <button onClick={() => setIsAddingCard(false)} className="text-slate-400 hover:text-white px-4 py-2 text-xs font-bold">Cancel</button>
                                 <button onClick={handleAddCard} className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded-lg text-xs font-bold flex items-center gap-2">
                                     <Save size={14} /> Save Card
                                 </button>
                             </div>
                        </motion.div>
                    )}

                    <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden">
                        <table className="w-full text-left text-sm text-slate-400">
                            <thead className="bg-slate-900 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-800">
                                <tr>
                                    <th className="px-6 py-4">ID</th>
                                    <th className="px-6 py-4">Title</th>
                                    <th className="px-6 py-4">Category</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-900">
                                {cards.map(card => (
                                    <tr key={card.id} className="hover:bg-slate-900/50 transition-colors">
                                        <td className="px-6 py-4 font-mono text-xs text-slate-500">{card.number || card.id}</td>
                                        <td className="px-6 py-4 text-white font-medium">{card.title || card.text}</td>
                                        <td className="px-6 py-4">
                                            <span className="bg-slate-900 border border-slate-800 px-2 py-1 rounded text-[10px] font-mono text-indigo-300 uppercase tracking-wider">
                                                {card.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right flex justify-end gap-3">
                                            <button className="text-indigo-400 hover:text-indigo-300"><Edit size={16} /></button>
                                            <button className="text-slate-600 hover:text-red-500"><Trash2 size={16} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            )}

            {/* --- BOOKING ENGINE TAB --- */}
            {activeTab === 'booking' && (
                <motion.div 
                    key="booking"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                >
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-8">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <Calendar className="text-indigo-500" />
                                Coaching Slots
                            </h2>
                            <span className="text-slate-500 font-mono text-xs">Timezone: Asia/Jakarta (GMT+7)</span>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            {slots.map(slot => (
                                <button 
                                    key={slot.id}
                                    onClick={() => toggleSlot(slot.id)}
                                    disabled={slot.status === 'booked'}
                                    className={`
                                        p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all group relative overflow-hidden
                                        ${slot.status === 'available' ? 'bg-slate-900 border-slate-800 hover:border-green-500/50 hover:bg-slate-800' : ''}
                                        ${slot.status === 'closed' ? 'bg-slate-950 border-slate-800 opacity-50' : ''}
                                        ${slot.status === 'booked' ? 'bg-indigo-900/20 border-indigo-500/30 cursor-not-allowed' : ''}
                                    `}
                                >
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{slot.day}</span>
                                    <span className="text-lg font-bold text-white">{slot.time}</span>
                                    
                                    <div className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                        slot.status === 'available' ? 'bg-green-900/20 text-green-500' : 
                                        slot.status === 'booked' ? 'bg-indigo-500 text-white' : 
                                        'bg-slate-800 text-slate-500'
                                    }`}>
                                        {slot.status}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </motion.div>
            )}

            {/* --- BROADCAST TAB --- */}
            {activeTab === 'broadcast' && (
                <motion.div 
                    key="broadcast"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="max-w-2xl mx-auto"
                >
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-8 shadow-2xl">
                         <div className="w-16 h-16 bg-indigo-900/20 text-indigo-500 rounded-2xl flex items-center justify-center mb-6 border border-indigo-500/20">
                             <Radio size={32} />
                         </div>
                         <h2 className="text-2xl font-bold text-white mb-2">System Broadcast</h2>
                         <p className="text-slate-400 text-sm mb-8 leading-relaxed">
                             This message will be pushed to all active devices immediately. Use for urgent system updates or global announcements.
                         </p>
                         
                         <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Notification Message</label>
                         <textarea 
                            value={broadcastMsg}
                            onChange={(e) => setBroadcastMsg(e.target.value)}
                            placeholder="Type your message here..."
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white mb-6 h-32 focus:border-indigo-500 focus:outline-none resize-none font-medium"
                         />
                         
                         <div className="flex justify-between items-center">
                             <span className="text-xs text-slate-500 font-mono">Target: All Users (1,219)</span>
                             <button 
                                onClick={handleBroadcast}
                                disabled={!broadcastMsg}
                                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-8 rounded-xl flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                             >
                                 Broadcast Now <ChevronRight size={16} />
                             </button>
                         </div>
                    </div>
                </motion.div>
            )}

        </AnimatePresence>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
