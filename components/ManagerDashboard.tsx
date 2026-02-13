
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, TrendingUp, Activity, ShieldAlert, BarChart3, ArrowUpRight, 
  UserPlus, Trash2, Gift, Plus, Settings, Coffee, Car, Clock, Crown, Image as ImageIcon, 
  Mail, X, PlusCircle, Check, FileText, Search, CheckCircle2, Heart, MessageCircle, Share2,
  FileSpreadsheet, ChevronDown, Crop, AlertTriangle, Send, PackageCheck, Pencil, Copy
} from 'lucide-react';
import { Reward, ShopConfig, JournalLog } from '../types';
// Reward Icons
import {
  Plane, Ticket, Music, Camera, Gamepad, Smartphone, Laptop, Watch, Headphones,
  Sun, Moon, Umbrella, Anchor, MapPin, Navigation, Flag, Award, Medal, Star,
  Zap, Battery, Cpu, Database, Wifi, Server, Monitor, Printer, Speaker, Mic,
  Book, Bookmark, Briefcase, Calculator, Clipboard, Compass, Globe, Key, Lock,
  ShoppingBag, ShoppingCart, Tag, Truck, Wallet, CreditCard, DollarSign,
  Pizza, Beer, Wine, Cake
} from 'lucide-react';

interface ManagerDashboardProps {
    rewardsInventory: Reward[];
    onUpdateInventory: (rewards: Reward[]) => void;
    shopConfig?: ShopConfig;
    onUpdateShopConfig?: (config: ShopConfig) => void;
    logs?: JournalLog[];
    onUpdateLogs?: (logs: JournalLog[]) => void;
    onShareLog?: (log: JournalLog) => void;
}

// --- MOCK TEAM DATA ---
interface TeamMember {
    id: number;
    name: string;
    role: string;
    email: string;
    status: 'active' | 'inactive';
    lastActive: string;
    avatar: string;
    visionScore: number;
}

const INITIAL_TEAM: TeamMember[] = [
    { id: 1, name: 'Sarah Jenkins', role: 'Front Desk', email: 'sarah.j@hotel.com', status: 'active', lastActive: '2 hrs ago', avatar: 'SJ', visionScore: 82 },
    { id: 2, name: 'David Chen', role: 'Housekeeping', email: 'david.c@hotel.com', status: 'active', lastActive: '5 hrs ago', avatar: 'DC', visionScore: 75 },
    { id: 3, name: 'Maria Gonzalez', role: 'F&B Manager', email: 'maria.g@hotel.com', status: 'active', lastActive: '1 hr ago', avatar: 'MG', visionScore: 91 },
    { id: 4, name: 'Budi Santoso', role: 'Engineering', email: 'budi.s@hotel.com', status: 'inactive', lastActive: '4 days ago', avatar: 'BS', visionScore: 64 },
    { id: 5, name: 'Siti Rahma', role: 'Sales', email: 'siti.r@hotel.com', status: 'inactive', lastActive: '15 days ago', avatar: 'SR', visionScore: 58 },
];

// --- MOCK REDEMPTION DATA ---
interface RedemptionRequest {
    id: string;
    userName: string;
    userAvatar: string;
    userRole: string;
    rewardTitle: string;
    cost: number;
    requestedAt: string;
    status: 'pending' | 'delivered';
    email: string; // Added email field
}

const INITIAL_REDEMPTIONS: RedemptionRequest[] = [
    { id: 'req-1', userName: 'Sarah Jenkins', userAvatar: 'SJ', userRole: 'Front Desk', rewardTitle: 'Free Coffee', cost: 500, requestedAt: 'Oct 26, 2023', status: 'pending', email: 'sarah.j@hotel.com' },
    { id: 'req-2', userName: 'David Chen', userAvatar: 'DC', userRole: 'Housekeeping', rewardTitle: 'Golden Theme', cost: 1000, requestedAt: 'Oct 25, 2023', status: 'delivered', email: 'david.c@hotel.com' },
    { id: 'req-3', userName: 'Maria Gonzalez', userAvatar: 'MG', userRole: 'F&B Manager', rewardTitle: 'VIP Parking Spot', cost: 5000, requestedAt: 'Oct 20, 2023', status: 'pending', email: 'maria.g@hotel.com' },
];

// --- GRAPH DATA MOCKS ---
const GRAPH_DATA = {
    week: [12, 18, 15, 22, 28, 25, 30],
    month: [10, 15, 12, 20, 25, 22, 18, 24, 30, 28, 35, 32, 28, 25, 20, 18, 22, 26, 30, 35, 40, 38, 35, 32, 28, 30, 35, 42, 45, 40]
};

// --- EXTENDED ICON MAP ---
const ICON_MAP: Record<string, React.FC<any>> = {
    gift: Gift, coffee: Coffee, crown: Crown, car: Car, clock: Clock,
    plane: Plane, ticket: Ticket, music: Music, camera: Camera, gamepad: Gamepad,
    smartphone: Smartphone, laptop: Laptop, watch: Watch, headphones: Headphones,
    sun: Sun, moon: Moon, umbrella: Umbrella, anchor: Anchor, mappin: MapPin,
    navigation: Navigation, flag: Flag, award: Award, medal: Medal, star: Star,
    zap: Zap, battery: Battery, cpu: Cpu, database: Database, wifi: Wifi,
    server: Server, monitor: Monitor, printer: Printer, speaker: Speaker, mic: Mic,
    book: Book, bookmark: Bookmark, briefcase: Briefcase, calculator: Calculator,
    clipboard: Clipboard, compass: Compass, globe: Globe, key: Key, lock: Lock,
    shoppingbag: ShoppingBag, shoppingcart: ShoppingCart, tag: Tag, truck: Truck,
    wallet: Wallet, creditcard: CreditCard, dollarsign: DollarSign,
    pizza: Pizza, beer: Beer, wine: Wine, cake: Cake
};

const ManagerDashboard: React.FC<ManagerDashboardProps> = ({ 
    rewardsInventory, 
    onUpdateInventory,
    shopConfig,
    onUpdateShopConfig,
    logs = [],
    onUpdateLogs,
    onShareLog
}) => {
  // Tabs Config
  const TABS = [
      { id: 'overview', label: 'Overview' },
      { id: 'team', label: 'Team Management' },
      { id: 'logs', label: 'Habits Logs' },
      { id: 'rewards', label: 'Reward Management' }
  ];

  const [activeTab, setActiveTab] = useState('overview');
  const [team, setTeam] = useState<TeamMember[]>(INITIAL_TEAM);
  const [logSearch, setLogSearch] = useState('');
  
  // --- OVERVIEW MODAL STATE ---
  const [selectedStat, setSelectedStat] = useState<'habits' | 'scores' | 'crisis' | null>(null);

  // --- GRAPH STATE ---
  const [graphRange, setGraphRange] = useState<'week' | 'month'>('week');

  // --- ADD MEMBER STATE ---
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  
  // --- REWARD MANAGEMENT STATE ---
  const [rewardSubTab, setRewardSubTab] = useState<'inventory' | 'requests'>('inventory');
  const [isAddingReward, setIsAddingReward] = useState(false);
  const [newReward, setNewReward] = useState<Partial<Reward>>({ title: '', cost: 500, type: 'real', icon: 'gift' });
  const [rewardImageType, setRewardImageType] = useState<'icon' | 'image'>('icon');
  const [redemptionRequests, setRedemptionRequests] = useState<RedemptionRequest[]>(INITIAL_REDEMPTIONS);
  const [rewardToDelete, setRewardToDelete] = useState<number | null>(null); 
  
  // --- DELIVERY MODAL STATE ---
  const [deliveryModalOpen, setDeliveryModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<RedemptionRequest | null>(null);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- CONFIG EMAIL STATE ---
  const [emailInput, setEmailInput] = useState('');
  const [configuredEmails, setConfiguredEmails] = useState<string[]>([]);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');
  const [isEditingEmails, setIsEditingEmails] = useState(false);

  // --- LOG ACTIONS STATE ---
  const [commentingLogId, setCommentingLogId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  // For Editing Comments
  const [editingComment, setEditingComment] = useState<{ logId: string, index: number, text: string } | null>(null);

  // Initialize Config
  useEffect(() => {
    if (shopConfig?.adminEmails) {
        setConfiguredEmails(shopConfig.adminEmails);
    }
  }, [shopConfig]);

  // --- ACTIONS ---

  const handleStatClick = (stat: 'team' | 'habits' | 'scores' | 'crisis') => {
      if (stat === 'team') {
          setActiveTab('team');
      } else {
          setSelectedStat(stat);
      }
  };

  const handleExportTable = (format: 'csv' | 'pdf') => {
      alert(`Exporting data as ${format.toUpperCase()}...`);
  };

  const handleAddMember = () => {
      if(!newMemberName || !newMemberEmail) return;
      const newMember: TeamMember = {
          id: Date.now(),
          name: newMemberName,
          role: 'New Hire',
          email: newMemberEmail,
          status: 'active',
          lastActive: 'Invite Sent',
          avatar: newMemberName.substring(0,2).toUpperCase(),
          visionScore: 50
      };
      setTeam([...team, newMember]);
      setNewMemberName('');
      setNewMemberEmail('');
      setIsAddingMember(false);
  };

  const handleRemoveMember = (id: number) => {
      if(window.confirm("Are you sure you want to remove this team member?")) {
          setTeam(team.filter(m => m.id !== id));
      }
  };

  const handleAddAdminEmail = (e?: React.MouseEvent | React.KeyboardEvent) => {
    if (e) e.preventDefault();
    if (emailInput && !configuredEmails.includes(emailInput)) {
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput)) {
         setConfiguredEmails([...configuredEmails, emailInput]);
         setEmailInput('');
      } else {
        alert("Please enter a valid email address.");
      }
    }
  };

  const handleRemoveAdminEmail = (email: string) => {
    setConfiguredEmails(configuredEmails.filter(e => e !== email));
  };

  const handleSaveConfig = () => {
    if (onUpdateShopConfig && shopConfig) {
        onUpdateShopConfig({
            ...shopConfig,
            adminEmails: configuredEmails
        });
        setSaveStatus('saved');
        setIsEditingEmails(false);
        setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  const handleAddReward = () => {
      if(!newReward.title || !newReward.cost) return;
      const reward: Reward = {
          id: Date.now(),
          title: newReward.title,
          cost: Number(newReward.cost),
          type: newReward.type as 'real' | 'digital',
          icon: newReward.icon || 'gift',
          imageUrl: newReward.imageUrl
      };
      onUpdateInventory([...rewardsInventory, reward]);
      setNewReward({ title: '', cost: 500, type: 'real', icon: 'gift' });
      setRewardImageType('icon');
      setIsAddingReward(false);
  };

  const initiateDeleteReward = (id: number) => {
      setRewardToDelete(id);
  };

  const confirmDeleteReward = () => {
      if (rewardToDelete) {
          onUpdateInventory(rewardsInventory.filter(r => r.id !== rewardToDelete));
          setRewardToDelete(null);
      }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
          const imageUrl = URL.createObjectURL(file);
          setNewReward(prev => ({ ...prev, imageUrl: imageUrl }));
      }
  };

  // --- DELIVERY LOGIC ---
  const openDeliveryModal = (request: RedemptionRequest) => {
      setSelectedRequest(request);
      setEmailSubject(`Reward Redemption: ${request.rewardTitle}`);
      setEmailBody(`Hi ${request.userName},

I received your request to redeem "${request.rewardTitle}". 

This is to confirm that I have processed your reward. 
${request.rewardTitle === 'Free Coffee' ? 'You can pick up your voucher at the front desk.' : 'Please enjoy your reward!'}

Keep up the fantastic work!

Best,
The Management Team`);
      setDeliveryModalOpen(true);
  };

  const handleSendDelivery = () => {
      if (!selectedRequest) return;
      
      setSendingEmail(true);
      // Simulate Email Sending
      setTimeout(() => {
          setRedemptionRequests(prev => prev.map(req => 
              req.id === selectedRequest.id ? { ...req, status: 'delivered' } : req
          ));
          setSendingEmail(false);
          setDeliveryModalOpen(false);
          setSelectedRequest(null);
      }, 1500);
  };

  const updateLog = (updatedLog: JournalLog) => {
      if(onUpdateLogs) {
          onUpdateLogs(logs.map(log => log.id === updatedLog.id ? updatedLog : log));
      }
  };

  const markLogReviewed = (logId: string) => {
      const log = logs.find(l => l.id === logId);
      if(log) updateLog({...log, status: 'reviewed'});
  };
  
  const toggleLikeLog = (logId: string) => {
      const log = logs.find(l => l.id === logId);
      if(log) {
          const isLiked = !log.isLiked;
          updateLog({
              ...log,
              isLiked,
              likes: isLiked ? (log.likes || 0) + 1 : (log.likes || 1) - 1
          });
      }
  };

  const handleAddComment = (logId: string) => {
      if(!commentText.trim()) return;
      const log = logs.find(l => l.id === logId);
      if(log) {
          updateLog({
              ...log,
              managerComments: [...(log.managerComments || []), commentText]
          });
          setCommentText('');
          setCommentingLogId(null);
      }
  };

  // --- COMMENT EDITING ---
  const handleEditComment = (logId: string, index: number, currentText: string) => {
      setEditingComment({ logId, index, text: currentText });
  };

  const handleSaveEditedComment = () => {
      if (!editingComment) return;
      const log = logs.find(l => l.id === editingComment.logId);
      if (log && log.managerComments) {
          const newComments = [...log.managerComments];
          newComments[editingComment.index] = editingComment.text;
          updateLog({ ...log, managerComments: newComments });
          setEditingComment(null);
      }
  };

  const handleDeleteComment = (logId: string, index: number) => {
      if (!confirm("Delete this comment?")) return;
      const log = logs.find(l => l.id === logId);
      if (log && log.managerComments) {
          const newComments = [...log.managerComments];
          newComments.splice(index, 1);
          updateLog({ ...log, managerComments: newComments });
      }
  };

  const handleShareToTribe = (log: JournalLog) => {
      if(onShareLog) {
          onShareLog(log);
          updateLog({...log, isSharedToFeed: true});
      }
  };

  const filteredLogs = logs.filter(log => 
      log.userName.toLowerCase().includes(logSearch.toLowerCase()) || 
      log.cardTitle.toLowerCase().includes(logSearch.toLowerCase())
  );

  // --- HELPER: GRAPH PATH GENERATOR ---
  const getGraphPath = (data: number[]) => {
      const max = Math.max(...data) * 1.1;
      const min = 0;
      const width = 100;
      const height = 50;
      const stepX = width / (data.length - 1);
      
      const points = data.map((val, i) => {
          const x = i * stepX;
          const y = height - ((val - min) / (max - min)) * height;
          return `${x},${y}`;
      });

      return `M ${points.join(' L ')}`;
  };

  // --- RENDER HELPERS ---
  const renderIcon = (iconName: string, className: string) => {
    const IconComponent = ICON_MAP[iconName] || Gift;
    return <IconComponent className={className} />;
  };

  // --- DETAILED STATS MODAL CONTENT ---
  const renderDetailedStats = () => {
      if (!selectedStat) return null;

      let title = '';
      let content = null;

      if (selectedStat === 'habits') {
          title = 'Detailed Habits Log';
          content = (
              <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px]">
                      <tr>
                          <th className="px-4 py-3">Date</th>
                          <th className="px-4 py-3">Employee</th>
                          <th className="px-4 py-3">Card</th>
                          <th className="px-4 py-3">Action</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                      {logs.map(log => (
                          <tr key={log.id}>
                              <td className="px-4 py-3">{new Date(log.timestamp).toLocaleDateString()}</td>
                              <td className="px-4 py-3 font-bold text-slate-700">{log.userName}</td>
                              <td className="px-4 py-3 text-slate-500">{log.cardTitle}</td>
                              <td className="px-4 py-3 truncate max-w-[200px] text-xs italic text-slate-400">{log.entryText}</td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          );
      } else if (selectedStat === 'scores') {
          title = 'VisionScore Report';
          content = (
              <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px]">
                      <tr>
                          <th className="px-4 py-3">Rank</th>
                          <th className="px-4 py-3">Employee</th>
                          <th className="px-4 py-3">Role</th>
                          <th className="px-4 py-3 text-right">VisionScore™</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                      {team.sort((a,b) => b.visionScore - a.visionScore).map((member, idx) => (
                          <tr key={member.id}>
                              <td className="px-4 py-3 text-slate-400">#{idx + 1}</td>
                              <td className="px-4 py-3 font-bold text-slate-700">{member.name}</td>
                              <td className="px-4 py-3 text-slate-500">{member.role}</td>
                              <td className="px-4 py-3 text-right font-black text-[#192f61]">{member.visionScore}</td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          );
      } else if (selectedStat === 'crisis') {
          title = 'Crisis & Recovery Logs';
          // Mock filtering for crisis cards
          const crisisLogs = logs.filter(l => l.cardCategory === 'Empathy' || l.entryText.toLowerCase().includes('angry') || l.entryText.toLowerCase().includes('fail'));
          content = (
              <div className="space-y-3">
                  {crisisLogs.length > 0 ? crisisLogs.map(log => (
                      <div key={log.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <div className="flex justify-between mb-1">
                              <span className="font-bold text-slate-700 text-sm">{log.userName}</span>
                              <span className="text-[10px] text-slate-400">{new Date(log.timestamp).toLocaleDateString()}</span>
                          </div>
                          <div className="flex gap-2 items-start">
                              <ShieldAlert size={14} className="text-rose-500 mt-0.5 shrink-0" />
                              <p className="text-xs text-slate-600 italic">{log.entryText}</p>
                          </div>
                      </div>
                  )) : (
                      <div className="text-center py-8 text-slate-400">No crisis logs detected in current period.</div>
                  )}
              </div>
          );
      }

      return (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                onClick={() => setSelectedStat(null)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 20 }}
                className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl z-10 overflow-hidden flex flex-col max-h-[80vh]"
              >
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                      <div className="flex items-center gap-3">
                          <div className="bg-[#192f61] p-2 rounded-lg text-white">
                              <FileText size={18} />
                          </div>
                          <h3 className="text-lg font-bold text-slate-800">{title}</h3>
                      </div>
                      <div className="flex gap-2">
                          <button onClick={() => handleExportTable('csv')} className="p-2 hover:bg-slate-100 rounded-full text-slate-500" title="Export CSV">
                              <FileSpreadsheet size={18} />
                          </button>
                          <button onClick={() => setSelectedStat(null)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
                              <X size={20} />
                          </button>
                      </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                      {content}
                  </div>
              </motion.div>
          </div>
      );
  };

  return (
    <div className="min-h-full pb-12">
      <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#192f61] flex items-center gap-2">
            <BarChart3 className="text-indigo-500" />
            Command Center
          </h1>
          <p className="text-slate-500 text-sm">Manage team, analyze performance, and configure rewards.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b border-slate-200 overflow-x-auto no-scrollbar">
          {TABS.map((tab) => {
              return (
                <button 
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-3 text-sm font-bold transition-colors relative whitespace-nowrap ${activeTab === tab.id ? 'text-[#192f61]' : 'text-slate-400'}`}
                >
                    {tab.label}
                    {activeTab === tab.id && <motion.div layoutId="cmdTab" className="absolute bottom-0 left-0 right-0 h-1 bg-[#192f61] rounded-t-full" />}
                </button>
              )
          })}
      </div>

      {/* TAB CONTENT */}
      
      {/* 1. OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* Quick Stats - CLICKABLE */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
                <motion.button 
                    whileHover={{ scale: 1.02 }}
                    onClick={() => handleStatClick('team')}
                    className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-left hover:shadow-md transition-shadow group"
                >
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors"><Users size={20} /></div>
                        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-emerald-50 text-emerald-600">Active</span>
                    </div>
                    <div className="text-3xl font-bold text-slate-800">{team.filter(m => m.status === 'active').length} <span className="text-sm font-medium text-slate-400">/ {team.length}</span></div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 flex items-center gap-1">
                        Team Members <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                </motion.button>

                <motion.button 
                    whileHover={{ scale: 1.02 }}
                    onClick={() => handleStatClick('habits')}
                    className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-left hover:shadow-md transition-shadow group"
                >
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors"><Activity size={20} /></div>
                        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-slate-100 text-slate-500">Weekly</span>
                    </div>
                    <div className="text-3xl font-bold text-slate-800">{logs.length}</div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 flex items-center gap-1">
                        Habits Logged <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                </motion.button>

                <motion.button 
                    whileHover={{ scale: 1.02 }}
                    onClick={() => handleStatClick('scores')}
                    className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-left hover:shadow-md transition-shadow group"
                >
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors"><TrendingUp size={20} /></div>
                        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-emerald-50 text-emerald-600">+4.2%</span>
                    </div>
                    <div className="text-3xl font-bold text-slate-800">78</div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 flex items-center gap-1">
                        Avg. VisionScore <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                </motion.button>

                <motion.button 
                    whileHover={{ scale: 1.02 }}
                    onClick={() => handleStatClick('crisis')}
                    className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 text-left hover:shadow-md transition-shadow group"
                >
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white transition-colors"><ShieldAlert size={20} /></div>
                        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-rose-100 text-rose-600">Action Req</span>
                    </div>
                    <div className="text-3xl font-bold text-slate-800">14</div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 flex items-center gap-1">
                        Crisis Saves <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                </motion.button>
            </div>

            {/* Behavioral Graph - DYNAMIC */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="font-bold text-slate-800 text-lg">Behavioral Consistency</h3>
                            <p className="text-xs text-slate-400">Habit completion trends over time.</p>
                        </div>
                        <div className="relative">
                            <select 
                                value={graphRange} 
                                onChange={(e) => setGraphRange(e.target.value as 'week' | 'month')}
                                className="appearance-none bg-slate-50 border border-slate-200 rounded-lg pl-3 pr-8 py-2 text-xs font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                            >
                                <option value="week">Last 7 Days</option>
                                <option value="month">Last 30 Days</option>
                            </select>
                            <ChevronDown size={14} className="absolute right-2 top-2.5 text-slate-400 pointer-events-none" />
                        </div>
                    </div>
                    
                    <div className="relative h-64 w-full flex-1">
                        <svg className="w-full h-full overflow-visible" viewBox="0 0 100 50" preserveAspectRatio="none">
                            <defs>
                                <linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1">
                                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.2" />
                                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                                </linearGradient>
                            </defs>
                            
                            {/* Grid Lines */}
                            <line x1="0" y1="0" x2="100" y2="0" stroke="#f1f5f9" strokeWidth="0.5" />
                            <line x1="0" y1="25" x2="100" y2="25" stroke="#f1f5f9" strokeWidth="0.5" />
                            <line x1="0" y1="50" x2="100" y2="50" stroke="#f1f5f9" strokeWidth="0.5" />

                            {/* Dynamic Path */}
                            <motion.path 
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1, d: getGraphPath(GRAPH_DATA[graphRange]) }}
                                transition={{ duration: 1.5, ease: "easeInOut" }}
                                fill="none" 
                                stroke="#6366f1" 
                                strokeWidth="1.5" 
                                strokeLinecap="round" 
                                strokeLinejoin="round"
                            />
                            
                            {/* Area Fill (Simplified) */}
                            <path 
                                d={`${getGraphPath(GRAPH_DATA[graphRange])} L 100 50 L 0 50 Z`} 
                                fill="url(#chartGradient)" 
                                opacity="0.5"
                            />
                        </svg>
                    </div>
                    <div className="flex justify-between mt-4 text-xs text-slate-400 font-medium">
                        {graphRange === 'week' ? (
                            <><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></>
                        ) : (
                            <><span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Week 4</span></>
                        )}
                    </div>
                </div>

                {/* Focus Cloud */}
                <div className="bg-[#192f61] p-6 rounded-2xl shadow-lg text-white relative overflow-hidden flex flex-col">
                    <div className="relative z-10">
                        <h3 className="font-bold text-lg mb-1">Focus Cloud</h3>
                        <p className="text-indigo-200 text-xs mb-6">Most logged categories this week.</p>
                        <div className="flex flex-wrap gap-2 justify-center items-center h-48 content-center">
                            <span className="text-3xl font-black text-white p-1">Greeting</span>
                            <span className="text-xl font-bold text-indigo-200 p-1">Speed</span>
                            <span className="text-lg font-bold text-blue-300 p-1">Smile</span>
                            <span className="text-base text-slate-300 p-1">Uniform</span>
                            <span className="text-xl font-bold text-indigo-300 p-1">Names</span>
                            <span className="text-sm text-slate-400 p-1">Cleanliness</span>
                        </div>
                        <div className="mt-auto pt-4 border-t border-white/10 flex gap-2">
                             <div className="p-1 bg-yellow-500 rounded-full h-fit"><ArrowUpRight size={12} className="text-[#192f61]" /></div>
                             <p className="text-xs text-indigo-100">Insight: Team is prioritizing <strong>Greeting</strong>. Consider reinforcing <strong>Speed</strong> next week.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* 2. TEAM TAB */}
      {activeTab === 'team' && (
         <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-in fade-in">
             <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                 <h3 className="font-bold text-slate-800">Team Roster ({team.length})</h3>
                 <button 
                    onClick={() => setIsAddingMember(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-[#192f61] text-white rounded-xl text-xs font-bold hover:bg-[#122247] transition-colors"
                 >
                     <UserPlus size={16} />
                     Add Member
                 </button>
             </div>

             {/* Add Member Form */}
             <AnimatePresence>
                 {isAddingMember && (
                     <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="bg-indigo-50 border-b border-indigo-100 p-4"
                     >
                         <div className="flex flex-col md:flex-row gap-4 items-end">
                             <div className="flex-1 w-full">
                                <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-wide">Full Name</label>
                                <input 
                                    type="text" 
                                    placeholder="e.g. John Doe" 
                                    value={newMemberName}
                                    onChange={(e) => setNewMemberName(e.target.value)}
                                    className="w-full mt-1 p-2 rounded-lg border border-indigo-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#192f61]"
                                />
                             </div>
                             <div className="flex-1 w-full">
                                <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-wide">Email Address</label>
                                <input 
                                    type="email" 
                                    placeholder="e.g. john.doe@company.com" 
                                    value={newMemberEmail}
                                    onChange={(e) => setNewMemberEmail(e.target.value)}
                                    className="w-full mt-1 p-2 rounded-lg border border-indigo-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#192f61]"
                                />
                             </div>
                             <div className="flex gap-2 w-full md:w-auto">
                                <button onClick={handleAddMember} className="flex-1 md:flex-none px-4 py-2 bg-green-600 text-white rounded-lg text-xs font-bold">Save</button>
                                <button onClick={() => setIsAddingMember(false)} className="flex-1 md:flex-none px-4 py-2 text-slate-500 text-xs font-bold">Cancel</button>
                             </div>
                         </div>
                     </motion.div>
                 )}
             </AnimatePresence>

             <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                      <tr>
                          <th className="px-6 py-4">Employee</th>
                          <th className="px-6 py-4">Role</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4">Last Active</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                      {team.map((member) => (
                          <tr key={member.id} className="hover:bg-slate-50 transition-colors">
                              <td className="px-6 py-4">
                                  <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                                          {member.avatar}
                                      </div>
                                      <div>
                                          <div className="font-bold text-slate-700">{member.name}</div>
                                          <div className="text-xs text-slate-400">{member.email}</div>
                                      </div>
                                  </div>
                              </td>
                              <td className="px-6 py-4 text-slate-500">{member.role}</td>
                              <td className="px-6 py-4">
                                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${member.status === 'active' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                                      {member.status}
                                  </span>
                              </td>
                              <td className="px-6 py-4 text-slate-500 text-xs">{member.lastActive}</td>
                              <td className="px-6 py-4 text-right">
                                  <button 
                                    onClick={() => handleRemoveMember(member.id)}
                                    className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                                  >
                                      <Trash2 size={16} />
                                  </button>
                              </td>
                          </tr>
                      ))}
                  </tbody>
             </table>
         </div>
      )}

      {/* 3. LOGS TAB */}
      {activeTab === 'logs' && (
          <div className="space-y-6 animate-in fade-in">
              {/* Filter Bar */}
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex gap-4">
                  <div className="relative flex-1">
                      <input 
                          type="text" 
                          placeholder="Search entries by name or topic..."
                          value={logSearch}
                          onChange={(e) => setLogSearch(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border-none text-sm focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                      />
                      <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  </div>
              </div>

              {/* Logs List */}
              <div className="space-y-4">
                  {filteredLogs.map((log) => (
                      <div key={log.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-3">
                              <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-sm font-bold text-slate-600 overflow-hidden">
                                      {log.userAvatar.length > 2 ? <img src={log.userAvatar} alt="Avatar" className="w-full h-full object-cover" /> : log.userAvatar}
                                  </div>
                                  <div>
                                      <div className="font-bold text-slate-800 text-sm">{log.userName}</div>
                                      <div className="text-xs text-slate-500">
                                          {log.userRole} • {new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                                      </div>
                                  </div>
                              </div>
                              <div className="flex items-center gap-2">
                                  {log.status === 'reviewed' ? (
                                      <span className="flex items-center gap-1 text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-100">
                                          <CheckCircle2 size={12} /> Reviewed
                                      </span>
                                  ) : (
                                      <button 
                                        onClick={() => markLogReviewed(log.id)}
                                        className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100 hover:bg-indigo-100 transition-colors"
                                      >
                                          Mark Reviewed
                                      </button>
                                  )}
                              </div>
                          </div>

                          {/* Card Context */}
                          <div className="mb-3">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide bg-slate-100 text-slate-600">
                                  <FileText size={12} />
                                  Card {log.cardId}: {log.cardTitle}
                              </span>
                          </div>

                          {/* Entry Text */}
                          <div className="bg-slate-50 p-4 rounded-xl text-sm text-slate-700 leading-relaxed italic border border-slate-100 mb-4">
                              "{log.entryText}"
                          </div>

                          {/* Manager Actions Bar */}
                          <div className="flex items-center gap-4 pt-3 border-t border-slate-100">
                             <button 
                                onClick={() => toggleLikeLog(log.id)}
                                className={`flex items-center gap-1.5 text-xs font-bold transition-colors ${log.isLiked ? 'text-rose-500' : 'text-slate-400 hover:text-slate-600'}`}
                             >
                                 <Heart size={16} className={log.isLiked ? 'fill-rose-500' : ''} />
                                 {log.likes || 0}
                             </button>
                             
                             <button 
                                onClick={() => setCommentingLogId(commentingLogId === log.id ? null : log.id)}
                                className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
                             >
                                 <MessageCircle size={16} />
                                 Comment
                             </button>

                             <button 
                                onClick={() => handleShareToTribe(log)}
                                disabled={log.isSharedToFeed}
                                className={`flex items-center gap-1.5 text-xs font-bold transition-colors ml-auto ${log.isSharedToFeed ? 'text-green-600 cursor-default' : 'text-slate-400 hover:text-indigo-600'}`}
                             >
                                 <Share2 size={16} />
                                 {log.isSharedToFeed ? 'Shared to Tribe' : 'Share to Tribe'}
                             </button>
                          </div>

                          {/* Comments Section */}
                          <AnimatePresence>
                              {((log.managerComments && log.managerComments.length > 0) || commentingLogId === log.id) && (
                                  <motion.div 
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mt-4 bg-slate-50/50 rounded-xl p-3 space-y-3"
                                  >
                                      {log.managerComments?.map((comment, i) => (
                                          <div key={i} className="flex gap-2 text-xs group/comment">
                                              <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-700 mt-0.5">M</div>
                                              
                                              {/* Editable Comment Block */}
                                              <div className="flex-1">
                                                  {editingComment?.logId === log.id && editingComment?.index === i ? (
                                                      <div className="flex gap-2 items-center">
                                                          <input 
                                                            type="text" 
                                                            value={editingComment.text}
                                                            onChange={(e) => setEditingComment({ ...editingComment, text: e.target.value })}
                                                            className="flex-1 bg-white border border-indigo-200 rounded px-2 py-1 text-xs outline-none"
                                                            autoFocus
                                                          />
                                                          <button onClick={handleSaveEditedComment} className="text-green-600 hover:text-green-800"><Check size={14} /></button>
                                                          <button onClick={() => setEditingComment(null)} className="text-slate-400 hover:text-slate-600"><X size={14} /></button>
                                                      </div>
                                                  ) : (
                                                      <div className="flex justify-between items-start bg-white p-2 rounded-lg shadow-sm border border-slate-100 text-slate-600">
                                                          <span>{comment}</span>
                                                          <div className="flex gap-1 opacity-0 group-hover/comment:opacity-100 transition-opacity">
                                                              <button onClick={() => handleEditComment(log.id, i, comment)} className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600"><Pencil size={10} /></button>
                                                              <button onClick={() => handleDeleteComment(log.id, i)} className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-rose-500"><Trash2 size={10} /></button>
                                                          </div>
                                                      </div>
                                                  )}
                                              </div>
                                          </div>
                                      ))}

                                      {commentingLogId === log.id && (
                                          <div className="flex gap-2">
                                              <input 
                                                type="text" 
                                                value={commentText}
                                                onChange={(e) => setCommentText(e.target.value)}
                                                placeholder="Write feedback..."
                                                className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-indigo-100"
                                                autoFocus
                                              />
                                              <button 
                                                onClick={() => handleAddComment(log.id)}
                                                className="bg-[#192f61] text-white px-3 py-1 rounded-lg text-xs font-bold"
                                              >
                                                  Send
                                              </button>
                                          </div>
                                      )}
                                  </motion.div>
                              )}
                          </AnimatePresence>
                      </div>
                  ))}

                  {filteredLogs.length === 0 && (
                      <div className="text-center py-12 text-slate-400">
                          No logs found matching your search.
                      </div>
                  )}
              </div>
          </div>
      )}

      {/* 4. REWARDS CONFIG TAB */}
      {activeTab === 'rewards' && (
          <div className="space-y-6 animate-in fade-in">
               
               {/* --- SECTION 1: CONFIGURATION --- */}
               <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-2xl relative overflow-hidden">
                 <div className="relative z-10">
                    <h3 className="font-bold text-[#192f61] mb-4 flex items-center gap-2">
                        <Settings size={18} />
                        Shop Configuration
                    </h3>
                    <div className="flex flex-col gap-4">
                        <div className="w-full">
                            <div className="flex justify-between items-center mb-3">
                                <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-wide">Admin Notification Emails</label>
                                {!isEditingEmails && (
                                    <button onClick={() => setIsEditingEmails(true)} className="text-xs text-indigo-600 font-bold hover:underline">Edit Emails</button>
                                )}
                            </div>
                            
                            {/* Email Input - Only when editing */}
                            {isEditingEmails && (
                                <div className="flex gap-2 mb-3 animate-in fade-in slide-in-from-top-2">
                                    <div className="relative flex-1">
                                            <input 
                                                    type="email" 
                                                    value={emailInput} 
                                                    onChange={(e) => setEmailInput(e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault(); 
                                                            handleAddAdminEmail();
                                                        }
                                                    }}
                                                    className="w-full p-2 pl-9 rounded-lg border border-indigo-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#192f61]"
                                                    placeholder="Add admin email..."
                                            />
                                            <Mail size={16} className="absolute left-3 top-2.5 text-indigo-300" />
                                    </div>
                                    <button 
                                            type="button"
                                            onClick={handleAddAdminEmail}
                                            className="px-4 py-2 bg-white border border-indigo-200 text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
                                    >
                                        <PlusCircle size={20} />
                                    </button>
                                </div>
                            )}

                            {/* Configured Emails List */}
                            <div className="flex flex-wrap gap-2">
                                {configuredEmails.map((email) => (
                                    <div key={email} className="bg-white px-3 py-1.5 rounded-full border border-indigo-100 flex items-center gap-2 text-sm text-indigo-800 shadow-sm">
                                        <span>{email}</span>
                                        {isEditingEmails && (
                                            <button 
                                                type="button"
                                                onClick={() => handleRemoveAdminEmail(email)}
                                                className="text-indigo-400 hover:text-rose-500"
                                            >
                                                <X size={14} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                                {configuredEmails.length === 0 && (
                                    <div className="text-xs text-indigo-400 italic">No admin emails configured.</div>
                                )}
                            </div>
                        </div>

                        {/* Save Actions */}
                        {isEditingEmails && (
                            <div className="flex justify-end pt-2 animate-in fade-in">
                                <button 
                                    type="button"
                                    onClick={handleSaveConfig}
                                    className="px-6 py-2 rounded-lg text-sm font-bold shadow-sm transition-all flex items-center gap-2 bg-[#192f61] text-white hover:bg-[#122247]"
                                >
                                    Save Settings
                                </button>
                            </div>
                        )}
                        {saveStatus === 'saved' && (
                            <div className="text-right text-xs text-green-600 font-bold flex items-center justify-end gap-1">
                                <Check size={14} /> Saved Successfully
                            </div>
                        )}
                    </div>
                 </div>
                 {/* Decor */}
                 <Mail className="absolute -bottom-6 -right-6 text-indigo-100/50 w-32 h-32 transform -rotate-12 pointer-events-none" />
              </div>

              {/* --- SECTION 2: MANAGEMENT TABS --- */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                      <div className="flex gap-4">
                          <button 
                            onClick={() => setRewardSubTab('inventory')}
                            className={`text-sm font-bold pb-2 transition-colors ${rewardSubTab === 'inventory' ? 'text-[#192f61] border-b-2 border-[#192f61]' : 'text-slate-400'}`}
                          >
                              Inventory
                          </button>
                          <button 
                            onClick={() => setRewardSubTab('requests')}
                            className={`text-sm font-bold pb-2 transition-colors ${rewardSubTab === 'requests' ? 'text-[#192f61] border-b-2 border-[#192f61]' : 'text-slate-400'}`}
                          >
                              Requests & Claims ({redemptionRequests.filter(r => r.status === 'pending').length})
                          </button>
                      </div>

                      {rewardSubTab === 'inventory' && (
                        <button 
                            onClick={() => setIsAddingReward(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-bold hover:bg-indigo-100 transition-colors"
                        >
                            <Plus size={16} />
                            Add Reward Item
                        </button>
                      )}
                  </div>
                  
                  {/* --- SUBTAB: INVENTORY --- */}
                  {rewardSubTab === 'inventory' && (
                    <>
                        {/* Add Reward Form - REDESIGNED */}
                        <AnimatePresence>
                            {isAddingReward && (
                                <motion.div 
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="bg-slate-50 border border-slate-200 rounded-xl p-6 mb-6"
                                >
                                    <div className="flex flex-col md:flex-row gap-6">
                                        {/* Visual Section (Left/Top) */}
                                        <div className="w-full md:w-1/3 flex flex-col gap-4">
                                            <label className="text-[10px] font-bold text-slate-400 uppercase">Visual Asset</label>
                                            <div className="flex gap-2 mb-2">
                                                <button onClick={() => setRewardImageType('icon')} className={`flex-1 py-1.5 text-xs font-bold rounded-lg border ${rewardImageType === 'icon' ? 'bg-[#192f61] text-white border-[#192f61]' : 'bg-white text-slate-500 border-slate-200'}`}>Icon</button>
                                                <button onClick={() => setRewardImageType('image')} className={`flex-1 py-1.5 text-xs font-bold rounded-lg border ${rewardImageType === 'image' ? 'bg-[#192f61] text-white border-[#192f61]' : 'bg-white text-slate-500 border-slate-200'}`}>Image</button>
                                            </div>

                                            {rewardImageType === 'image' ? (
                                                <div 
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="w-full aspect-video border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center text-slate-400 hover:bg-white hover:border-indigo-400 cursor-pointer transition-colors relative overflow-hidden bg-white"
                                                >
                                                    {newReward.imageUrl ? (
                                                        <>
                                                            <img src={newReward.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                                                            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity">
                                                                <span className="text-white text-xs font-bold flex items-center gap-1"><Crop size={14} /> Change</span>
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <ImageIcon size={24} className="mb-2" />
                                                            <span className="text-xs font-bold">Upload Photo</span>
                                                        </>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="w-full aspect-video bg-white border border-slate-200 rounded-xl p-4 overflow-y-auto custom-scrollbar">
                                                    <div className="grid grid-cols-5 gap-2">
                                                        {Object.keys(ICON_MAP).map(icon => (
                                                            <button
                                                                key={icon}
                                                                onClick={() => setNewReward({...newReward, icon})}
                                                                className={`p-2 rounded-lg flex items-center justify-center transition-all ${newReward.icon === icon ? 'bg-indigo-100 text-indigo-600 ring-2 ring-indigo-500' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                                            >
                                                                {renderIcon(icon, "w-5 h-5")}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Inputs Section */}
                                        <div className="flex-1 flex flex-col gap-4">
                                            <div>
                                                <label className="text-[10px] font-bold text-slate-400 uppercase">Title</label>
                                                <input type="text" value={newReward.title} onChange={e => setNewReward({...newReward, title: e.target.value})} className="w-full mt-1 p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#192f61]" placeholder="e.g. Free Lunch Voucher" />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-[10px] font-bold text-slate-400 uppercase">Cost (XP)</label>
                                                    <input type="number" value={newReward.cost} onChange={e => setNewReward({...newReward, cost: Number(e.target.value)})} className="w-full mt-1 p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#192f61]" placeholder="500" />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold text-slate-400 uppercase">Type</label>
                                                    <select 
                                                        value={newReward.type} 
                                                        onChange={e => setNewReward({...newReward, type: e.target.value as any})}
                                                        className="w-full mt-1 p-3 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#192f61]"
                                                    >
                                                        <option value="real">Physical Item</option>
                                                        <option value="digital">Digital Perk</option>
                                                    </select>
                                                </div>
                                            </div>
                                            
                                            <div className="mt-auto flex gap-3 pt-4">
                                                <button onClick={handleAddReward} className="flex-1 py-3 bg-green-600 text-white rounded-xl text-sm font-bold shadow-sm hover:bg-green-700 transition-colors">Save Reward</button>
                                                <button onClick={() => setIsAddingReward(false)} className="px-6 py-3 text-slate-500 text-sm font-bold hover:bg-slate-200 rounded-xl transition-colors bg-white border border-slate-200">Cancel</button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {rewardsInventory.map(reward => (
                                <div key={reward.id} className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 bg-white group hover:shadow-md transition-all overflow-hidden relative">
                                    {reward.imageUrl ? (
                                        <img src={reward.imageUrl} alt={reward.title} className="w-16 h-16 rounded-lg object-cover" />
                                    ) : (
                                        <div className="w-16 h-16 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-500 shrink-0">
                                            {renderIcon(reward.icon, "w-6 h-6")}
                                        </div>
                                    )}
                                    
                                    <div className="flex-1 min-w-0">
                                        <div className="font-bold text-slate-800 text-sm truncate">{reward.title}</div>
                                        <div className="text-xs text-slate-400 font-bold">{reward.cost} XP</div>
                                    </div>
                                    <button 
                                        onClick={() => initiateDeleteReward(reward.id)}
                                        className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all absolute right-2 top-2 bg-white/90 backdrop-blur-sm z-10"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </>
                  )}

                  {/* --- SUBTAB: REDEMPTION REQUESTS --- */}
                  {rewardSubTab === 'requests' && (
                      <div className="animate-in fade-in">
                          <table className="w-full text-left text-sm">
                              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                                  <tr>
                                      <th className="px-6 py-4">Employee</th>
                                      <th className="px-6 py-4">Reward</th>
                                      <th className="px-6 py-4">Date Requested</th>
                                      <th className="px-6 py-4">Status</th>
                                      <th className="px-6 py-4 text-right">Actions</th>
                                  </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                  {redemptionRequests.map((req) => (
                                      <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                                          <td className="px-6 py-4">
                                              <div className="flex items-center gap-3">
                                                  <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                                                      {req.userAvatar}
                                                  </div>
                                                  <div>
                                                      <div className="font-bold text-slate-700">{req.userName}</div>
                                                      <div className="text-xs text-slate-400">{req.userRole}</div>
                                                  </div>
                                              </div>
                                          </td>
                                          <td className="px-6 py-4">
                                              <div className="font-bold text-slate-800">{req.rewardTitle}</div>
                                              <div className="text-xs text-slate-400">{req.cost} XP</div>
                                          </td>
                                          <td className="px-6 py-4 text-slate-500 text-xs">{req.requestedAt}</td>
                                          <td className="px-6 py-4">
                                              {req.status === 'pending' ? (
                                                  <span className="px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-orange-100 text-orange-600 flex items-center gap-1 w-fit">
                                                      <Clock size={10} /> Pending
                                                  </span>
                                              ) : (
                                                  <span className="px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-green-100 text-green-600 flex items-center gap-1 w-fit">
                                                      <Check size={10} /> Delivered
                                                  </span>
                                              )}
                                          </td>
                                          <td className="px-6 py-4 text-right">
                                              {req.status === 'pending' && (
                                                  <button 
                                                      onClick={() => openDeliveryModal(req)}
                                                      className="flex items-center gap-1 ml-auto px-3 py-1.5 bg-[#192f61] text-white rounded-lg text-xs font-bold hover:bg-[#122247] transition-colors"
                                                  >
                                                      <PackageCheck size={14} />
                                                      Deliver
                                                  </button>
                                              )}
                                          </td>
                                      </tr>
                                  ))}
                              </tbody>
                          </table>
                          {redemptionRequests.length === 0 && (
                              <div className="text-center py-12 text-slate-400">No requests found.</div>
                          )}
                      </div>
                  )}
              </div>
          </div>
      )}

      {/* Render Overview Detailed Modal */}
      <AnimatePresence>
          {selectedStat && renderDetailedStats()}
      </AnimatePresence>

      {/* Reward Delete Confirmation Modal */}
      <AnimatePresence>
          {rewardToDelete && (
              <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    onClick={() => setRewardToDelete(null)}
                  />
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="relative bg-white w-full max-w-sm rounded-3xl p-6 text-center shadow-2xl"
                  >
                      <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                          <AlertTriangle size={32} />
                      </div>
                      <h3 className="text-xl font-bold text-slate-800 mb-2">Delete Reward?</h3>
                      <p className="text-slate-500 text-sm mb-6">
                          Are you sure you want to remove this item from the shop? This action cannot be undone.
                      </p>
                      <div className="flex gap-3">
                          <button 
                            onClick={() => setRewardToDelete(null)}
                            className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200"
                          >
                              Cancel
                          </button>
                          <button 
                            onClick={confirmDeleteReward}
                            className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold text-sm hover:bg-red-600 shadow-md"
                          >
                              Delete
                          </button>
                      </div>
                  </motion.div>
              </div>
          )}
      </AnimatePresence>

      {/* Reward Delivery Modal */}
      <AnimatePresence>
          {deliveryModalOpen && selectedRequest && (
              <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    onClick={() => !sendingEmail && setDeliveryModalOpen(false)}
                  />
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="relative bg-white w-full max-w-lg rounded-3xl p-0 text-left shadow-2xl overflow-hidden"
                  >
                      {/* Header */}
                      <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                          <h3 className="text-lg font-bold text-[#192f61] flex items-center gap-2">
                              <Mail size={18} />
                              Send Notification & Deliver
                          </h3>
                          <button onClick={() => !sendingEmail && setDeliveryModalOpen(false)}>
                              <X size={20} className="text-slate-400" />
                          </button>
                      </div>

                      {/* Form */}
                      <div className="p-6 space-y-4">
                          <div>
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">To</label>
                              <div className="font-medium text-sm text-slate-700">{selectedRequest.userName} &lt;{selectedRequest.email}&gt;</div>
                          </div>
                          <div>
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Subject</label>
                              <input 
                                  type="text" 
                                  value={emailSubject}
                                  onChange={(e) => setEmailSubject(e.target.value)}
                                  className="w-full mt-1 p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#192f61]"
                              />
                          </div>
                          <div>
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Message</label>
                              <textarea 
                                  value={emailBody}
                                  onChange={(e) => setEmailBody(e.target.value)}
                                  className="w-full h-32 mt-1 p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#192f61] resize-none"
                              />
                          </div>
                      </div>

                      {/* Footer Actions */}
                      <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                          <button 
                            onClick={() => setDeliveryModalOpen(false)}
                            className="px-4 py-2 text-slate-500 font-bold text-xs hover:bg-slate-100 rounded-lg transition-colors"
                            disabled={sendingEmail}
                          >
                              Cancel
                          </button>
                          <button 
                            onClick={handleSendDelivery}
                            className="px-6 py-2 bg-green-600 text-white font-bold text-xs rounded-xl shadow-sm hover:bg-green-700 transition-all flex items-center gap-2"
                            disabled={sendingEmail}
                          >
                              {sendingEmail ? (
                                  <>
                                      <span>Sending...</span>
                                  </>
                              ) : (
                                  <>
                                      <Send size={14} />
                                      <span>Send & Mark Delivered</span>
                                  </>
                              )}
                          </button>
                      </div>
                  </motion.div>
              </div>
          )}
      </AnimatePresence>

    </div>
  );
};

export default ManagerDashboard;
