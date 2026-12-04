
import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as LucideIcons from 'lucide-react';
import { 
  Users, FileText, Calendar, Radio, Plus, Edit, Trash2, 
  CheckCircle2, XCircle, Search, ShieldAlert, Save, Video, 
  Lock, Unlock, ChevronRight, Activity, Clock, RefreshCw,
  ShoppingBag, Upload, Download, FileSpreadsheet, Eye, X,
  ArrowLeft, Mail, UserPlus, FileDown, ArrowRight, TrendingUp, DollarSign,
  Inbox, Check, Megaphone, Send, BarChart2, LogOut
} from 'lucide-react';
import { CardData, CoachingSlot, StoreItem, ClientUser, GamificationConfig, FeedbackTicket, Announcement } from '../types';
import { useStore } from '../contexts/StoreContext';
import { nextCardId } from '../data/cards';
import { useUserActivity } from '../contexts/UserActivityContext';
import { useNotifications } from '../contexts/NotificationContext';

interface SuperAdminDashboardProps {
  onLogout?: () => void;
  onReportIssue?: (targetId: string | number, targetTitle: string, issueType: "broken_link" | "typo" | "disagreement" | "suggestion", message: string) => void;
}

// --- MOCK DATA ---
const MOCK_CLIENTS = [
  { id: 1, name: 'Merusaka Nusa Dua', industry: 'Hospitality', users: 124, status: 'active', renewal: 'Dec 2026' },
  { id: 2, name: 'Siloam Hospitals', industry: 'Healthcare', users: 850, status: 'active', renewal: 'Oct 2026' },
  { id: 3, name: 'Atlas Beach Fest', industry: 'Hospitality', users: 45, status: 'suspended', renewal: 'Expired' },
  { id: 4, name: 'BCA Digital', industry: 'Corporate', users: 200, status: 'active', renewal: 'Jan 2027' },
];

const INITIAL_CLIENT_USERS: ClientUser[] = [
    { id: 'u1', name: 'Sarah Jenkins', email: 'sarah@merusaka.com', department: 'Front Office', role: 'manager', status: 'active', companyId: 1 },
    { id: 'u2', name: 'David Chen', email: 'david@merusaka.com', department: 'Housekeeping', role: 'employee', status: 'active', companyId: 1 },
    { id: 'u3', name: 'Dr. Budi', email: 'budi@siloam.com', department: 'Cardiology', role: 'manager', status: 'active', companyId: 2 },
];

const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({ 
    onLogout
}) => {
  const { cards, setCards, storeItems, setStoreItems, gameConfig, updateGameConfig } = useStore();
  const { coachingSlots: slots, setCoachingSlots: onUpdateSlots } = useUserActivity();
  const { feedbackTickets: tickets, resolveTicket: onResolveTicket, broadcastAnnouncement: onBroadcast, announcements } = useNotifications();

  const [activeTab, setActiveTab] = useState<'clients' | 'cms' | 'booking' | 'store' | 'broadcast' | 'economy' | 'inbox'>('clients');
  
  // Local State
  const [clients, setClients] = useState(MOCK_CLIENTS);
  
  // Broadcast State
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [broadcastExpiry, setBroadcastExpiry] = useState('24h');
  const [broadcastLink, setBroadcastLink] = useState('');
  
  // Client Management State
  const [selectedClient, setSelectedClient] = useState<typeof MOCK_CLIENTS[0] | null>(null);
  const [clientUsers, setClientUsers] = useState<ClientUser[]>(INITIAL_CLIENT_USERS);
  
  // Onboarding State
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [rosterPreview, setRosterPreview] = useState<ClientUser[] | null>(null);
  const rosterInputRef = useRef<HTMLInputElement>(null);

  // CMS State
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCard, setNewCard] = useState<Partial<CardData>>({ title: '', category: 'Foundation' });
  const [importPreview, setImportPreview] = useState<CardData[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Store State
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [newItem, setNewItem] = useState<Partial<StoreItem>>({ name: '', price: 0, category: 'physical', inStock: true });

  // Booking State
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().split('T')[0]);

  // --- HANDLERS ---

  const toggleClientStatus = (id: number) => {
    const client = clients.find(c => c.id === id);
    if (client && client.status === 'active') {
        if (!confirm(`Are you sure you want to SUSPEND ${client.name}? This will prevent all their users from logging in.`)) return;
    }
    setClients(prev => prev.map(c => c.id === id ? { ...c, status: c.status === 'active' ? 'suspended' : 'active' } : c));
  };

  const handleBroadcastSubmit = () => {
    if (!broadcastMsg.trim() || !onBroadcast) return;

    const now = new Date();
    let expiresAt = new Date();
    
    switch(broadcastExpiry) {
        case '24h': expiresAt.setHours(now.getHours() + 24); break;
        case '48h': expiresAt.setHours(now.getHours() + 48); break;
        case '1week': expiresAt.setDate(now.getDate() + 7); break;
    }

    onBroadcast({
        id: `sys-ann-${Date.now()}`,
        level: 'platform',
        authorName: 'VisionBound HQ',
        message: broadcastMsg,
        ctaLink: broadcastLink || undefined,
        ctaLabel: broadcastLink ? 'View Details' : undefined,
        expiresAt: expiresAt.toISOString(),
        createdAt: now.toISOString(),
        readReceipts: []
    });

    setBroadcastMsg('');
    setBroadcastLink('');
    alert(`System-wide broadcast sent to ${clients.reduce((acc, c) => acc + c.users, 0)} users.`);
  };

  const handleExportReachReport = () => {
      alert("Downloading reach report CSV...");
  };

  // Filter Platform Broadcasts
  const platformBroadcasts = announcements.filter(a => a.level === 'platform');
  const totalUsers = clients.reduce((acc, c) => acc + c.users, 0);

  const handleAddCard = () => {
    if (!newCard.title) return;
    const id = nextCardId(cards);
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

    setCards([...cards, card]);
    setIsAddingCard(false);
    setNewCard({ title: '', category: 'Foundation' });
  };

  // --- MASS ONBOARDING LOGIC ---
  const handleDownloadRosterTemplate = () => {
      const csvContent = "data:text/csv;charset=utf-8,Name,Email,Department,Role\nJohn Doe,john@company.com,Front Desk,employee";
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "visionbound_roster_template.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const handleRosterUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !selectedClient) return;

      const reader = new FileReader();
      reader.onload = (evt) => {
          const text = evt.target?.result as string;
          const lines = text.split('\n');
          const parsedUsers: ClientUser[] = [];
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

          // Skip header, iterate lines
          lines.slice(1).forEach((line, index) => {
              const cols = line.split(',');
              if (cols.length >= 2) {
                  const name = cols[0]?.trim();
                  const email = cols[1]?.trim();
                  const dept = cols[2]?.trim();
                  const role = cols[3]?.trim().toLowerCase();

                  if (name && email && emailRegex.test(email)) {
                      parsedUsers.push({
                          id: `new-${Date.now()}-${index}`,
                          name,
                          email,
                          department: dept || 'General',
                          role: (role === 'manager' || role === 'admin') ? 'manager' : 'employee',
                          status: 'pending',
                          companyId: selectedClient.id
                      });
                  }
              }
          });

          if (parsedUsers.length > 0) {
              setRosterPreview(parsedUsers);
          } else {
              alert("No valid users found in CSV. Please check the format.");
          }
      };
      reader.readAsText(file);
      if (rosterInputRef.current) rosterInputRef.current.value = '';
  };

  const confirmRosterImport = () => {
      if (rosterPreview && selectedClient) {
          setClientUsers(prev => [...prev, ...rosterPreview]);
          
          // Update client count mock (optional visual sync)
          setClients(prev => prev.map(c => c.id === selectedClient.id ? { ...c, users: c.users + rosterPreview.length } : c));
          
          alert(`${rosterPreview.length} accounts created for ${selectedClient.name}. Welcome emails sent.`);
          setRosterPreview(null);
          setIsOnboardingOpen(false);
      }
  };

  // --- BULK IMPORT CARDS LOGIC ---
  const handleDownloadTemplate = () => {
      const csvContent = "data:text/csv;charset=utf-8,Category,Title,Text,Icon\nFoundation,Smile More,Smile at everyone you see.,Smile";
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "visionbound_import_template.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (evt) => {
          const text = evt.target?.result as string;
          const lines = text.split('\n');
          const parsedCards: CardData[] = [];
          
          // Skip header row, iterate lines
          lines.slice(1).forEach((line, index) => {
              const cols = line.split(',');
              if (cols.length >= 2 && cols[0] && cols[1]) {
                  const id = nextCardId([...cards, ...parsedCards]);
                  
                  // Dynamic Icon Lookup
                  const iconName = cols[3]?.trim();
                  const IconComponent = iconName && (LucideIcons as any)[iconName] 
                      ? (LucideIcons as any)[iconName] 
                      : Activity;

                  parsedCards.push({
                      id,
                      number: id.padStart(2, '0'),
                      category: cols[0]?.trim() || 'Foundation',
                      title: cols[1]?.trim() || 'Untitled Card',
                      description: cols[2]?.trim() || 'No description provided.', // Text maps to Description
                      icon: IconComponent,
                      prompt: 'Imported via CSV',
                      quote: 'Service Excellence.',
                      author: 'VisionBound',
                      color: 'bg-slate-900', // Default
                      status: 'pool'
                  } as CardData);
              }
          });
          
          if (parsedCards.length > 0) {
              setImportPreview(parsedCards);
          } else {
              alert("No valid cards found in CSV.");
          }
      };
      reader.readAsText(file);
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleMergeImport = () => {
      if (importPreview) {
          setCards([...cards, ...importPreview]);
          setImportPreview(null);
          alert(`Successfully imported ${importPreview.length} cards.`);
      }
  };

  // --- STORE LOGIC ---
  const handleDeleteCard = (id: string | number) => {
      if (confirm('Are you sure you want to permanently delete this card from the library?')) {
          setCards(cards.filter(c => c.id !== id));
      }
  };

  const handleAddItem = () => {
      if (!newItem.name || !newItem.price || !setStoreItems) return;
      
      const item: StoreItem = {
          id: crypto.randomUUID ? crypto.randomUUID() : `item-${Date.now()}`,
          name: newItem.name,
          description: newItem.description || 'New item description.',
          price: Number(newItem.price),
          category: newItem.category || 'physical',
          imageUrl: newItem.imageUrl || 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80',
          inStock: newItem.inStock !== undefined ? newItem.inStock : true
      };

      setStoreItems([...storeItems, item]);
      setIsAddingItem(false);
      setNewItem({ name: '', price: 0, category: 'physical', inStock: true });
  };

  const toggleStock = (id: string) => {
      if (setStoreItems) {
          setStoreItems(storeItems.map(i => i.id === id ? { ...i, inStock: !i.inStock } : i));
      }
  };

  const handleDeleteItem = (id: string) => {
      if (setStoreItems && confirm('Are you sure you want to remove this product?')) {
          setStoreItems(storeItems.filter(i => i.id !== id));
      }
  };

  // --- BOOKING LOGIC ---
  const filteredSlots = slots.filter(s => s.date === bookingDate).sort((a,b) => a.time.localeCompare(b.time));

  const handleGenerateSlots = () => {
      if (!onUpdateSlots) return;
      
      const times = [
          '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', 
          '11:00 AM', '11:30 AM', '01:00 PM', '01:30 PM', 
          '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', 
          '04:00 PM', '04:30 PM'
      ];

      const newSlots: CoachingSlot[] = [];
      times.forEach(time => {
          // Check if slot already exists
          const exists = slots.some(s => s.date === bookingDate && s.time === time);
          if (!exists) {
              newSlots.push({
                  id: Date.now() + Math.random().toString(),
                  date: bookingDate,
                  time,
                  status: 'open'
              });
          }
      });

      onUpdateSlots([...slots, ...newSlots]);
  };

  const toggleSlotStatus = (slot: CoachingSlot) => {
      if (!onUpdateSlots) return;

      let newStatus = slot.status;
      let bookedBy = slot.bookedBy;
      let bookedByCompany = slot.bookedByCompany;

      if (slot.status === 'open') {
          newStatus = 'closed';
      } else if (slot.status === 'closed') {
          newStatus = 'open';
      } else if (slot.status === 'booked') {
          if (!confirm(`Cancel booking for ${slot.bookedBy}?`)) return;
          newStatus = 'open';
          bookedBy = undefined;
          bookedByCompany = undefined;
      }

      onUpdateSlots(slots.map(s => s.id === slot.id ? { ...s, status: newStatus, bookedBy, bookedByCompany } : s));
  };

  // --- ECONOMY CONFIG HANDLERS ---
  const handleConfigChange = (key: keyof GamificationConfig, value: number) => {
      if (updateGameConfig && gameConfig) {
          updateGameConfig({ ...gameConfig, [key]: value });
      }
  };

  // --- SORT TICKETS ---
  const sortedTickets = [...tickets].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans p-6 md:p-10 -mx-4 -my-6 lg:-m-10">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 border-b border-slate-800 pb-6 gap-6">
        <div className="flex justify-between items-start w-full md:w-auto">
           <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-red-900/20 text-red-500 rounded-lg border border-red-900/50">
                  <ShieldAlert size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-black text-white tracking-tight">SUPERADMIN</h1>
                <p className="text-[10px] text-red-400 font-mono uppercase tracking-widest">System Control Console</p>
              </div>
           </div>
           {onLogout && (
               <button 
                   onClick={onLogout}
                   className="md:hidden flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-rose-500 transition-colors bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 shadow-sm"
               >
                   <LogOut size={14} />
                   Sign Out
               </button>
           )}
        </div>
        
        {!selectedClient && (
            <div className="flex items-center gap-4 w-full md:w-auto">
                <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto max-w-full">
                {[
                    { id: 'clients', icon: Users, label: 'Clients' },
                    { id: 'cms', icon: FileText, label: 'Content CMS' },
                    { id: 'store', icon: ShoppingBag, label: 'Store Manager' },
                    { id: 'booking', icon: Calendar, label: 'Booking' },
                    { id: 'economy', icon: TrendingUp, label: 'Economy' },
                    { id: 'inbox', icon: Inbox, label: 'Inbox', badge: tickets.filter(t => t.status === 'open').length },
                    { id: 'broadcast', icon: Radio, label: 'Broadcast' },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap relative ${activeTab === tab.id ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900'}`}
                    >
                        <tab.icon size={16} />
                        {tab.label}
                        {tab.badge && tab.badge > 0 && (
                            <span className="ml-1 bg-red-500 text-white text-[9px] px-1.5 py-0.5 rounded-full">{tab.badge}</span>
                        )}
                    </button>
                ))}
                </div>
                {onLogout && (
                    <button 
                        onClick={onLogout}
                        className="hidden md:flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-rose-500 transition-colors bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-800 shadow-sm"
                    >
                        <LogOut size={16} />
                        Sign Out
                    </button>
                )}
            </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
            
            {/* --- INBOX TAB --- */}
            {activeTab === 'inbox' && !selectedClient && (
                <motion.div 
                    key="inbox"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                >
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
                        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <Inbox size={20} className="text-indigo-500" />
                                Feedback Inbox
                            </h2>
                            <span className="text-xs text-slate-500 font-mono">
                                {tickets.filter(t => t.status === 'open').length} Open Issues
                            </span>
                        </div>

                        {sortedTickets.length === 0 ? (
                            <div className="p-12 text-center text-slate-500">
                                <p>No feedback tickets yet. Good job!</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-800">
                                {sortedTickets.map(ticket => (
                                    <div 
                                        key={ticket.id}
                                        className={`p-6 flex flex-col md:flex-row gap-4 transition-colors ${ticket.status === 'resolved' ? 'bg-slate-900/30 opacity-60' : 'hover:bg-slate-900/50'}`}
                                    >
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                                    ticket.issueType === 'broken_link' ? 'bg-red-900/20 text-red-400 border-red-900/50' :
                                                    ticket.issueType === 'typo' ? 'bg-orange-900/20 text-orange-400 border-orange-900/50' :
                                                    ticket.issueType === 'disagreement' ? 'bg-yellow-900/20 text-yellow-400 border-yellow-900/50' :
                                                    'bg-blue-900/20 text-blue-400 border-blue-900/50'
                                                }`}>
                                                    {ticket.issueType.replace('_', ' ')}
                                                </span>
                                                <span className="text-xs text-slate-500">
                                                    {new Date(ticket.createdAt).toLocaleDateString()}
                                                </span>
                                                {ticket.status === 'resolved' && (
                                                    <span className="text-xs font-bold text-green-500 flex items-center gap-1">
                                                        <Check size={12} /> Resolved
                                                    </span>
                                                )}
                                            </div>
                                            
                                            <h3 className={`font-bold mb-1 ${ticket.status === 'open' ? 'text-white' : 'text-slate-400'}`}>
                                                {ticket.targetTitle}
                                            </h3>
                                            
                                            <p className="text-sm text-slate-300 bg-slate-900 p-3 rounded-lg border border-slate-800 mb-2">
                                                "{ticket.message}"
                                            </p>
                                            
                                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                                <span className="font-bold text-slate-400">{ticket.userId}</span>
                                                <span>&bull;</span>
                                                <span className="font-mono">{ticket.userEmail}</span>
                                            </div>
                                        </div>

                                        <div className="flex items-start">
                                            {ticket.status === 'open' && onResolveTicket && (
                                                <button 
                                                    onClick={() => onResolveTicket(ticket.id)}
                                                    className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 shadow-lg transition-colors"
                                                >
                                                    <CheckCircle2 size={14} /> Mark Resolved
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </motion.div>
            )}

            {/* --- CLIENTS TAB --- */}
            {activeTab === 'clients' && (
                <motion.div 
                    key="clients"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                >
                    {!selectedClient ? (
                        /* Client List View */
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
                                    </tr>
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
                                            <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                                                <button 
                                                    onClick={() => setSelectedClient(client)}
                                                    className="text-indigo-400 hover:text-indigo-300 p-2 hover:bg-slate-800 rounded-lg transition-colors"
                                                    title="Manage Client"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button 
                                                    onClick={() => toggleClientStatus(client.id)}
                                                    className="text-slate-500 hover:text-white p-2 hover:bg-slate-800 rounded-lg transition-colors"
                                                >
                                                    {client.status === 'active' ? <Lock size={16} /> : <Unlock size={16} />}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        /* Client Detail View */
                        <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl p-6">
                            <div className="flex items-center gap-4 mb-8">
                                <button 
                                    onClick={() => setSelectedClient(null)}
                                    className="p-2 bg-slate-900 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors border border-slate-800"
                                >
                                    <ArrowLeft size={20} />
                                </button>
                                <div>
                                    <h2 className="text-2xl font-bold text-white">{selectedClient.name}</h2>
                                    <p className="text-slate-500 text-xs font-mono uppercase tracking-widest">Staff Management Portal</p>
                                </div>
                                <div className="ml-auto">
                                    <button 
                                        onClick={() => setIsOnboardingOpen(true)}
                                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-indigo-900/20"
                                    >
                                        <UserPlus size={18} />
                                        Bulk Onboard Staff
                                    </button>
                                </div>
                            </div>

                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Active User Directory</h3>
                            
                            <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-950 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-800">
                                        <tr>
                                            <th className="px-6 py-4">Name</th>
                                            <th className="px-6 py-4">Email</th>
                                            <th className="px-6 py-4">Department</th>
                                            <th className="px-6 py-4">Role</th>
                                            <th className="px-6 py-4 text-center">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800">
                                        {clientUsers.filter(u => u.companyId === selectedClient.id).map(user => (
                                            <tr key={user.id} className="hover:bg-slate-800/50 transition-colors">
                                                <td className="px-6 py-4 font-bold text-white">{user.name}</td>
                                                <td className="px-6 py-4 text-slate-400 flex items-center gap-2">
                                                    <Mail size={12} /> {user.email}
                                                </td>
                                                <td className="px-6 py-4 text-slate-300">{user.department}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded ${user.role === 'manager' ? 'bg-purple-900/30 text-purple-400 border border-purple-900/50' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                                                        {user.role}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    {user.status === 'active' ? (
                                                        <span className="text-green-500 text-xs font-bold flex items-center justify-center gap-1"><CheckCircle2 size={12}/> Active</span>
                                                    ) : (
                                                        <span className="text-yellow-500 text-xs font-bold flex items-center justify-center gap-1"><Clock size={12}/> Pending</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                        {clientUsers.filter(u => u.companyId === selectedClient.id).length === 0 && (
                                            <tr>
                                                <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                                    No users found. Import a roster to get started.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </motion.div>
            )}

            {/* ... other tabs ... */}
            {/* Keeping existing CMS, Store, Booking, Economy tabs logic from previous state */}
            
            {/* --- CMS TAB --- */}
            {activeTab === 'cms' && !selectedClient && (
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
                             {/* ... card form ... */}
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
                             <div className="flex justify-end gap-2">
                                 <button onClick={() => setIsAddingCard(false)} className="text-slate-400 hover:text-white px-4 py-2 text-xs font-bold">Cancel</button>
                                 <button onClick={handleAddCard} className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded-lg text-xs font-bold flex items-center gap-2">
                                     <Save size={14} /> Save Card
                                 </button>
                             </div>
                        </motion.div>
                    )}

                    {/* BULK IMPORT SECTION */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <FileSpreadsheet className="text-green-500" size={20} />
                                Bulk Import Cards
                            </h3>
                            <button onClick={handleDownloadTemplate} className="text-xs font-bold text-indigo-400 hover:text-white flex items-center gap-1">
                                <Download size={14} /> Template
                            </button>
                        </div>
                        
                        <div className="flex items-center gap-4">
                            <input 
                                type="file" 
                                accept=".csv" 
                                ref={fileInputRef}
                                onChange={handleFileUpload}
                                className="hidden" 
                            />
                            <button 
                                onClick={() => fileInputRef.current?.click()}
                                className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors border border-slate-700"
                            >
                                <Upload size={16} /> Upload CSV
                            </button>
                            <span className="text-xs text-slate-500">Supported: .csv (Category, Title, Text, Icon)</span>
                        </div>

                        {importPreview && (
                            <div className="mt-4 bg-slate-950 rounded-xl border border-slate-800 p-4">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-xs font-bold text-green-500 flex items-center gap-1">
                                        <CheckCircle2 size={14} /> Found {importPreview.length} valid cards
                                    </span>
                                    <div className="flex gap-2">
                                        <button onClick={() => setImportPreview(null)} className="text-slate-500 hover:text-white text-xs">Cancel</button>
                                        <button onClick={handleMergeImport} className="bg-green-600 hover:bg-green-500 text-white px-3 py-1 rounded text-xs font-bold">Confirm Merge</button>
                                    </div>
                                </div>
                                <div className="max-h-32 overflow-y-auto space-y-1 custom-scrollbar">
                                    {importPreview.map((c, i) => (
                                        <div key={i} className="text-[10px] text-slate-400 truncate flex gap-2">
                                            <span className="text-indigo-400 font-bold w-20">{c.category}</span>
                                            <span>{c.title}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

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
                                            <button 
                                                onClick={() => handleDeleteCard(card.id)}
                                                className="text-slate-600 hover:text-red-500"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            )}

            {/* --- STORE MANAGER TAB --- */}
            {activeTab === 'store' && !selectedClient && (
                <motion.div 
                    key="store"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                >
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <ShoppingBag className="text-indigo-500" />
                            Store Inventory ({storeItems.length})
                        </h2>
                        <button 
                            onClick={() => setIsAddingItem(!isAddingItem)}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors shadow-lg"
                        >
                            <Plus size={16} /> Add Product
                        </button>
                    </div>

                    {/* ... store form & list logic ... */}
                    {isAddingItem && (
                        <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="bg-slate-800/50 border border-slate-700 p-6 rounded-2xl mb-8"
                        >
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                 <div>
                                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Product Name</label>
                                     <input 
                                        type="text" 
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500"
                                        value={newItem.name}
                                        onChange={e => setNewItem({...newItem, name: e.target.value})}
                                     />
                                 </div>
                                 <div className="flex gap-4">
                                     <div className="flex-1">
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Price ($)</label>
                                        <input 
                                            type="number" 
                                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500"
                                            value={newItem.price}
                                            onChange={e => setNewItem({...newItem, price: parseFloat(e.target.value)})}
                                        />
                                     </div>
                                     <div className="flex-1">
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                                        <select 
                                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500"
                                            value={newItem.category}
                                            onChange={e => setNewItem({...newItem, category: e.target.value as any})}
                                        >
                                            <option value="physical">Physical</option>
                                            <option value="digital">Digital</option>
                                            <option value="service">Service</option>
                                        </select>
                                     </div>
                                 </div>
                             </div>
                             <div className="mb-4">
                                 <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                                 <textarea 
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 resize-none h-20"
                                    value={newItem.description}
                                    onChange={e => setNewItem({...newItem, description: e.target.value})}
                                 />
                             </div>
                             <div className="flex justify-end gap-2">
                                 <button onClick={() => setIsAddingItem(false)} className="text-slate-400 hover:text-white px-4 py-2 text-xs font-bold">Cancel</button>
                                 <button onClick={handleAddItem} className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded-lg text-xs font-bold flex items-center gap-2">
                                     <Save size={14} /> Save Product
                                 </button>
                             </div>
                        </motion.div>
                    )}

                    <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden">
                        <table className="w-full text-left text-sm text-slate-400">
                            <thead className="bg-slate-900 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-800">
                                <tr>
                                    <th className="px-6 py-4">Image</th>
                                    <th className="px-6 py-4">Product Name</th>
                                    <th className="px-6 py-4">Category</th>
                                    <th className="px-6 py-4">Price</th>
                                    <th className="px-6 py-4 text-center">In Stock</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-900">
                                {storeItems.map(item => (
                                    <tr key={item.id} className="hover:bg-slate-900/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="w-10 h-10 bg-slate-800 rounded-lg overflow-hidden">
                                                <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-white font-medium">
                                            {item.name}
                                            <div className="text-xs text-slate-500 truncate max-w-[200px]">{item.description}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="bg-slate-900 border border-slate-800 px-2 py-1 rounded text-[10px] font-mono text-indigo-300 uppercase tracking-wider">
                                                {item.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-mono text-white">${item.price.toFixed(2)}</td>
                                        <td className="px-6 py-4 text-center">
                                            <button 
                                                onClick={() => toggleStock(item.id)}
                                                className={`px-3 py-1 rounded text-[10px] font-bold uppercase border transition-colors ${item.inStock ? 'bg-green-900/20 text-green-500 border-green-900/50' : 'bg-red-900/20 text-red-500 border-red-900/50'}`}
                                            >
                                                {item.inStock ? 'Yes' : 'No'}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 text-right flex justify-end gap-3 items-center h-full">
                                            <button className="text-indigo-400 hover:text-indigo-300"><Edit size={16} /></button>
                                            <button onClick={() => handleDeleteItem(item.id)} className="text-slate-600 hover:text-red-500"><Trash2 size={16} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            )}

            {/* --- BOOKING ENGINE TAB --- */}
            {activeTab === 'booking' && !selectedClient && (
                <motion.div 
                    key="booking"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                >
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-8">
                        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                            <div>
                                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                    <Calendar className="text-indigo-500" />
                                    Coaching Schedule Manager
                                </h2>
                                <span className="text-slate-500 font-mono text-xs">Timezone: Asia/Jakarta (GMT+7)</span>
                            </div>
                            
                            <div className="flex items-center gap-4">
                                <input 
                                    type="date" 
                                    value={bookingDate}
                                    onChange={(e) => setBookingDate(e.target.value)}
                                    className="bg-slate-900 border border-slate-700 text-white px-4 py-2 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                                />
                                <button 
                                    onClick={handleGenerateSlots}
                                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2"
                                >
                                    <RefreshCw size={14} /> Generate Day
                                </button>
                            </div>
                        </div>
                        
                        {filteredSlots.length > 0 ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                                {filteredSlots.map(slot => (
                                    <button 
                                        key={slot.id}
                                        onClick={() => toggleSlotStatus(slot)}
                                        className={`
                                            p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all relative overflow-hidden h-28
                                            ${slot.status === 'open' ? 'bg-slate-900 border-slate-800 hover:border-green-500/50 hover:bg-slate-800' : ''}
                                            ${slot.status === 'closed' ? 'bg-slate-950 border-slate-800 opacity-50' : ''}
                                            ${slot.status === 'booked' ? 'bg-indigo-900/20 border-indigo-500/50' : ''}
                                        `}
                                    >
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{slot.time}</span>
                                        
                                        {slot.status === 'booked' ? (
                                            <div className="text-center">
                                                <div className="text-xs font-bold text-white mb-1 truncate max-w-[100px]">{slot.bookedBy}</div>
                                                <div className="text-[9px] text-indigo-400 truncate max-w-[100px]">{slot.bookedByCompany}</div>
                                            </div>
                                        ) : (
                                            <span className="text-xs font-bold text-slate-400">
                                                {slot.status === 'open' ? 'Available' : 'Closed'}
                                            </span>
                                        )}
                                        
                                        <div className={`absolute bottom-2 left-2 right-2 h-1 rounded-full ${
                                            slot.status === 'open' ? 'bg-green-500' : 
                                            slot.status === 'booked' ? 'bg-indigo-500' : 
                                            'bg-slate-800'
                                        }`} />
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-20 border-2 border-dashed border-slate-800 rounded-2xl">
                                <p className="text-slate-500 text-sm mb-4">No slots generated for this date.</p>
                                <button onClick={handleGenerateSlots} className="text-indigo-400 hover:text-indigo-300 text-sm font-bold underline">Generate Standard 9-5 Slots</button>
                            </div>
                        )}
                    </div>
                </motion.div>
            )}

            {/* --- ECONOMY TAB --- */}
            {activeTab === 'economy' && !selectedClient && gameConfig && updateGameConfig && (
                <motion.div 
                    key="economy"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                >
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-8 shadow-2xl">
                        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-slate-800">
                            <div className="p-3 bg-indigo-900/30 text-indigo-400 rounded-xl border border-indigo-900/50">
                                <DollarSign size={32} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-white">Gamification Economy</h2>
                                <p className="text-slate-400 text-sm">Control point values and store inflation rates.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Points per Habit */}
                            <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
                                <div className="flex justify-between mb-4">
                                    <label className="text-sm font-bold text-slate-300 uppercase tracking-wide">Points per Habit Log</label>
                                    <span className="text-xl font-black text-indigo-400">{gameConfig.pointsPerHabit} XP</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="5" 
                                    max="50" 
                                    step="5"
                                    value={gameConfig.pointsPerHabit}
                                    onChange={(e) => updateGameConfig({ ...gameConfig, pointsPerHabit: parseInt(e.target.value) })}
                                    className="w-full accent-indigo-500 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                                />
                                <div className="flex justify-between text-xs text-slate-500 mt-2 font-mono">
                                    <span>5</span>
                                    <span>50</span>
                                </div>
                            </div>

                            {/* Streak Bonus */}
                            <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
                                <div className="flex justify-between mb-4">
                                    <label className="text-sm font-bold text-slate-300 uppercase tracking-wide">Streak Bonus</label>
                                    <span className="text-xl font-black text-green-400">{gameConfig.pointsPerStreakBonus} XP</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="10" 
                                    max="200" 
                                    step="10"
                                    value={gameConfig.pointsPerStreakBonus}
                                    onChange={(e) => updateGameConfig({ ...gameConfig, pointsPerStreakBonus: parseInt(e.target.value) })}
                                    className="w-full accent-green-500 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                                />
                                <div className="flex justify-between text-xs text-slate-500 mt-2 font-mono">
                                    <span>10</span>
                                    <span>200</span>
                                </div>
                            </div>

                            {/* Perfect Day (Milestone) Bonus */}
                            <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
                                <div className="flex justify-between mb-4">
                                    <label className="text-sm font-bold text-slate-300 uppercase tracking-wide">Milestone Bonus</label>
                                    <span className="text-xl font-black text-yellow-400">{gameConfig.pointsPerPerfectDay} XP</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="50" 
                                    max="500" 
                                    step="50"
                                    value={gameConfig.pointsPerPerfectDay}
                                    onChange={(e) => updateGameConfig({ ...gameConfig, pointsPerPerfectDay: parseInt(e.target.value) })}
                                    className="w-full accent-yellow-500 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                                />
                                <div className="flex justify-between text-xs text-slate-500 mt-2 font-mono">
                                    <span>50</span>
                                    <span>500</span>
                                </div>
                            </div>

                            {/* Inflation Rate */}
                            <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
                                <div className="flex justify-between mb-4">
                                    <label className="text-sm font-bold text-slate-300 uppercase tracking-wide">Store Inflation Multiplier</label>
                                    <span className="text-xl font-black text-red-400">{gameConfig.storeInflationRate}x</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="0.5" 
                                    max="2.0" 
                                    step="0.1"
                                    value={gameConfig.storeInflationRate}
                                    onChange={(e) => updateGameConfig({ ...gameConfig, storeInflationRate: parseFloat(e.target.value) })}
                                    className="w-full accent-red-500 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                                />
                                <div className="flex justify-between text-xs text-slate-500 mt-2 font-mono">
                                    <span>0.5x</span>
                                    <span>2.0x</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* --- BROADCAST TAB --- */}
            {activeTab === 'broadcast' && !selectedClient && (
                <motion.div 
                    key="broadcast"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="max-w-4xl mx-auto"
                >
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* New Broadcast Widget */}
                        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-8 shadow-2xl flex flex-col h-full">
                             <div className="flex items-center gap-4 mb-6">
                                 <div className="w-12 h-12 bg-indigo-900/20 text-indigo-500 rounded-xl flex items-center justify-center border border-indigo-500/20">
                                     <Radio size={24} />
                                 </div>
                                 <div>
                                     <h2 className="text-xl font-bold text-white">Platform Broadcaster</h2>
                                     <p className="text-slate-400 text-xs">Push alerts to ALL companies.</p>
                                 </div>
                             </div>
                             
                             <div className="flex-1 space-y-4">
                                 <div>
                                     <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Message</label>
                                     <textarea 
                                        value={broadcastMsg}
                                        onChange={(e) => setBroadcastMsg(e.target.value)}
                                        placeholder="Type your system-wide message here..."
                                        className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white h-32 focus:border-indigo-500 focus:outline-none resize-none font-medium text-sm"
                                     />
                                 </div>

                                 <div className="grid grid-cols-2 gap-4">
                                     <div>
                                         <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Expiration</label>
                                         <select 
                                            value={broadcastExpiry}
                                            onChange={(e) => setBroadcastExpiry(e.target.value)}
                                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white text-sm focus:border-indigo-500 focus:outline-none"
                                         >
                                             <option value="24h">24 Hours</option>
                                             <option value="48h">48 Hours</option>
                                             <option value="1week">1 Week</option>
                                         </select>
                                     </div>
                                     <div>
                                         <label className="block text-xs font-bold text-slate-500 uppercase mb-2">CTA Link</label>
                                         <input 
                                            type="text"
                                            value={broadcastLink}
                                            onChange={(e) => setBroadcastLink(e.target.value)}
                                            placeholder="Optional URL"
                                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white text-sm focus:border-indigo-500 focus:outline-none"
                                         />
                                     </div>
                                 </div>
                             </div>
                             
                             <div className="mt-6 pt-6 border-t border-slate-800 flex justify-between items-center">
                                 <span className="text-xs text-slate-500 font-mono">Target: {totalUsers} Users</span>
                                 <button 
                                    onClick={handleBroadcastSubmit}
                                    disabled={!broadcastMsg}
                                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-6 rounded-xl flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                                 >
                                     Broadcast Now <Send size={14} />
                                 </button>
                             </div>
                        </div>

                        {/* Recent Broadcasts & Stats */}
                        <div className="flex flex-col gap-6">
                            {/* Reach Summary */}
                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="font-bold text-white text-sm uppercase tracking-wide">Platform Reach</h3>
                                    <button onClick={handleExportReachReport} className="text-xs font-bold text-indigo-400 hover:text-white flex items-center gap-1">
                                        <Download size={12} /> CSV Report
                                    </button>
                                </div>
                                <div className="flex items-end gap-4">
                                    <div className="flex-1">
                                        <div className="text-3xl font-black text-white mb-1">
                                            {totalUsers > 0 ? '85%' : '0%'}
                                        </div>
                                        <p className="text-xs text-slate-500">Avg Read Rate (24h)</p>
                                    </div>
                                    <div className="flex-1 text-right">
                                        <div className="text-xl font-bold text-green-500 mb-1">1,042</div>
                                        <p className="text-xs text-slate-500">Total Active Users</p>
                                    </div>
                                </div>
                                <div className="mt-4 h-2 bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-indigo-500 w-[85%] rounded-full" />
                                </div>
                            </div>

                            {/* History List */}
                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex-1 flex flex-col">
                                <h3 className="font-bold text-white text-sm uppercase tracking-wide mb-4">Recent Broadcasts</h3>
                                <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar max-h-[300px]">
                                    {platformBroadcasts.length > 0 ? platformBroadcasts.map(b => (
                                        <div key={b.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors">
                                            <div className="flex justify-between items-start mb-2">
                                                <span className="text-xs font-mono text-slate-500">{new Date(b.createdAt).toLocaleDateString()}</span>
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${new Date(b.expiresAt) > new Date() ? 'bg-green-900/30 text-green-400' : 'bg-slate-800 text-slate-500'}`}>
                                                    {new Date(b.expiresAt) > new Date() ? 'Active' : 'Expired'}
                                                </span>
                                            </div>
                                            <p className="text-sm text-slate-300 font-medium line-clamp-2 mb-3">{b.message}</p>
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-indigo-400 font-bold">{b.readReceipts?.length || 0} Reads</span>
                                                <span className="text-slate-600">{b.authorName}</span>
                                            </div>
                                        </div>
                                    )) : (
                                        <div className="text-center py-8 text-slate-500 text-xs">No broadcast history.</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}

        </AnimatePresence>

        {/* --- MASS ONBOARDING MODAL --- */}
        {/* ... existing modal code ... */}
        <AnimatePresence>
            {isOnboardingOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsOnboardingOpen(false)}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.95, opacity: 0 }}
                        className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-8"
                    >
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                    <UserPlus className="text-indigo-500" />
                                    Mass Onboarding
                                </h2>
                                <p className="text-slate-400 text-sm mt-1">Import staff for {selectedClient?.name}</p>
                            </div>
                            <button onClick={() => setIsOnboardingOpen(false)} className="text-slate-500 hover:text-white" aria-label="Close">
                                <X size={20} />
                            </button>
                        </div>

                        {!rosterPreview ? (
                            <div className="space-y-6">
                                <div className="p-6 border-2 border-dashed border-slate-700 rounded-xl text-center hover:bg-slate-800/50 transition-colors">
                                    <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-400">
                                        <FileSpreadsheet size={24} />
                                    </div>
                                    <h3 className="text-white font-bold mb-2">Upload Roster CSV</h3>
                                    <p className="text-slate-500 text-xs mb-6">Supported Format: Name, Email, Department, Role</p>
                                    
                                    <div className="flex justify-center gap-4">
                                        <button 
                                            onClick={handleDownloadRosterTemplate}
                                            className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg text-xs font-bold hover:bg-slate-700 flex items-center gap-2"
                                        >
                                            <FileDown size={14} /> Download Template
                                        </button>
                                        <div className="relative">
                                            <input 
                                                type="file" 
                                                accept=".csv"
                                                ref={rosterInputRef}
                                                onChange={handleRosterUpload}
                                                className="absolute inset-0 opacity-0 cursor-pointer"
                                            />
                                            <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-500 flex items-center gap-2">
                                                <Upload size={14} /> Select File
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center">
                                    <div className="text-green-500 font-bold text-sm flex items-center gap-2">
                                        <CheckCircle2 size={16} />
                                        Ready to import {rosterPreview.length} users
                                    </div>
                                    <button onClick={() => setRosterPreview(null)} className="text-slate-500 text-xs hover:text-white underline">
                                        Cancel & Re-upload
                                    </button>
                                </div>

                                <div className="max-h-60 overflow-y-auto border border-slate-800 rounded-xl custom-scrollbar">
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-slate-950 text-slate-500 sticky top-0">
                                            <tr>
                                                <th className="p-3">Name</th>
                                                <th className="p-3">Email</th>
                                                <th className="p-3">Role</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-800 text-slate-300">
                                            {rosterPreview.map((u, i) => (
                                                <tr key={i}>
                                                    <td className="p-3">{u.name}</td>
                                                    <td className="p-3">{u.email}</td>
                                                    <td className="p-3 uppercase text-[10px]">{u.role}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                                    <button 
                                        onClick={() => setIsOnboardingOpen(false)}
                                        className="px-4 py-2 text-slate-400 font-bold text-sm hover:text-white"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        onClick={confirmRosterImport}
                                        className="px-6 py-2 bg-green-600 text-white rounded-xl font-bold text-sm hover:bg-green-500 shadow-lg flex items-center gap-2"
                                    >
                                        Confirm Import <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
