
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, TrendingUp, Activity, ShieldAlert, BarChart3, ArrowUpRight, 
  UserPlus, Trash2, Gift, Plus, Settings, Coffee, Car, Clock, Crown, Image as ImageIcon, 
  Mail, X, PlusCircle, Check, FileText, Search, CheckCircle2, Heart, MessageCircle, Share2,
  FileSpreadsheet, ChevronDown, Crop, AlertTriangle, Send, PackageCheck, Pencil, Copy,
  Calendar, Megaphone, Eye, EyeOff, Award, ArrowDownRight, LogOut
} from 'lucide-react';
import { Reward, ShopConfig, JournalLog, CoachingSlot, Announcement } from '../types';
import BookingModal from './BookingModal';
import { useStore } from '../contexts/StoreContext';
import { useUserActivity } from '../contexts/UserActivityContext';
import { useNotifications } from '../contexts/NotificationContext';
import { useAuth } from '../contexts/AuthContext';
import { useHabitContext } from '../contexts/HabitContext';
// Reward Icons
import {
  Plane, Ticket, Music, Camera, Gamepad, Smartphone, Laptop, Watch, Headphones,
  Sun, Moon, Umbrella, Anchor, MapPin, Navigation, Flag, Medal, Star,
  Zap, Battery, Cpu, Database, Wifi, Server, Monitor, Printer, Speaker, Mic,
  Book, Bookmark, Briefcase, Calculator, Clipboard, Compass, Globe, Key, Lock,
  ShoppingBag, ShoppingCart, Tag, Truck, Wallet, CreditCard, DollarSign,
  Pizza, Beer, Wine, Cake
} from 'lucide-react';

const MotionDiv = motion.div as any;
const MotionButton = motion.button as any;
const MotionPath = motion.path as any;

interface ManagerDashboardProps {
    onShareLog?: (log: JournalLog) => void;
    onLogout?: () => void;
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

// --- DIAGNOSTIC GRAPH DATA ---
const COMPARISON_DATA = {
    week: {
        team: [15, 25, 18, 35, 42, 38, 45], // Added '18' to trigger risk indicator (drop from 25)
        companyAvg: [12, 18, 15, 22, 28, 25, 30] 
    },
    month: {
        team: [20, 22, 25, 24, 30, 35, 32, 28, 25, 20, 18, 22, 28, 35, 40, 45, 42, 38, 35, 32, 30, 28, 30, 35, 40, 42, 45, 48, 50, 45],
        companyAvg: [15, 16, 18, 20, 22, 24, 25, 26, 25, 24, 23, 22, 24, 26, 28, 30, 32, 31, 30, 29, 28, 27, 26, 28, 30, 32, 34, 35, 36, 38]
    }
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
    onShareLog,
    onLogout
}) => {
  const { rewardsInventory, setRewardsInventory: onUpdateInventory, shopConfig, updateShopConfig: onUpdateShopConfig } = useStore();
  const { coachingSlots: slots, bookSlot: onBookSlot } = useUserActivity();
  const { broadcastAnnouncement: onBroadcast, announcements } = useNotifications();
  const { user: currentUser } = useAuth();
  const { journalLogs: logs, setJournalLogs: onUpdateLogs } = useHabitContext();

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
  const [hoveredRisk, setHoveredRisk] = useState<{ x: number, y: number, dateIndex: number } | null>(null);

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

  const [editingLog, setEditingLog] = useState<{ id: string, text: string } | null>(null);

  // --- BOOKING STATE ---
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // --- BROADCAST STATE ---
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastExpiry, setBroadcastExpiry] = useState('24h');
  const [viewingAnalyticsId, setViewingAnalyticsId] = useState<string | null>(null);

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

  const handleDeleteLog = (id: string) => {
      if(window.confirm("Are you sure you want to delete this log entry?")) {
          if(onUpdateLogs) {
              onUpdateLogs(logs.filter(l => l.id !== id));
          }
      }
  };

  const handleEditLog = (id: string, text: string) => {
      setEditingLog({ id, text });
  };

  const handleSaveEditedLog = () => {
      if (!editingLog) return;
      const log = logs.find(l => l.id === editingLog.id);
      if (log) {
          updateLog({ ...log, entryText: editingLog.text });
          setEditingLog(null);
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
    if (window.confirm(`Are you sure you want to remove ${email} from the admin list?`)) {
      setConfiguredEmails(configuredEmails.filter(e => e !== email));
    }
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

  // --- BROADCAST HANDLER ---
  const handleInternalBroadcast = () => {
      if (!broadcastMessage.trim() || !onBroadcast || !currentUser) return;

      const now = new Date();
      let expiresAt = new Date();
      
      switch(broadcastExpiry) {
          case '24h': expiresAt.setHours(now.getHours() + 24); break;
          case '48h': expiresAt.setHours(now.getHours() + 48); break;
          case '1week': expiresAt.setDate(now.getDate() + 7); break;
      }

      onBroadcast({
          id: `ann-${Date.now()}`,
          level: 'company',
          companyId: currentUser.companyId,
          authorName: currentUser.name,
          message: broadcastMessage,
          expiresAt: expiresAt.toISOString(),
          createdAt: now.toISOString(),
          readReceipts: []
      });

      setBroadcastMessage('');
      alert('Internal broadcast sent to team members.');
  };

  // --- HELPER: GRAPH PATH GENERATOR ---
  const getGraphPath = (data: number[], maxVal: number, width: number, height: number, paddingX: number, paddingY: number) => {
      if (data.length < 2) return "";

      const stepX = (width - (paddingX * 2)) / (data.length - 1);
      const availableHeight = height - (paddingY * 2);
      
      const points = data.map((val, i) => {
          const x = paddingX + (i * stepX);
          const relativeValue = (val / maxVal);
          const y = height - paddingY - (relativeValue * availableHeight);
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
          // Filter logs for negative keywords
          const crisisLogs = logs.filter(log => 
              log.entryText.toLowerCase().includes('angry') || 
              log.entryText.toLowerCase().includes('upset') ||
              log.entryText.toLowerCase().includes('complain') ||
              log.entryText.toLowerCase().includes('fail')
          );
          
          content = (
              <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px]">
                      <tr>
                          <th className="px-4 py-3">Date</th>
                          <th className="px-4 py-3">Employee</th>
                          <th className="px-4 py-3">Incident</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                      {crisisLogs.length > 0 ? crisisLogs.map(log => (
                          <tr key={log.id}>
                              <td className="px-4 py-3">{new Date(log.timestamp).toLocaleDateString()}</td>
                              <td className="px-4 py-3 font-bold text-slate-700">{log.userName}</td>
                              <td className="px-4 py-3 text-rose-600 font-medium">{log.entryText}</td>
                          </tr>
                      )) : (
                          <tr>
                              <td colSpan={3} className="px-4 py-8 text-center text-slate-400">No crisis incidents detected.</td>
                          </tr>
                      )}
                  </tbody>
              </table>
          );
      }

      return (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                  <h3 className="font-bold text-slate-800">{title}</h3>
                  <button onClick={() => setSelectedStat(null)} className="text-slate-400 hover:text-slate-600" aria-label="Close"><X size={18} /></button>
              </div>
              <div className="max-h-[400px] overflow-y-auto">
                  {content}
              </div>
              <div className="p-4 border-t border-slate-100 flex justify-end gap-2 bg-slate-50">
                  <button onClick={() => handleExportTable('csv')} className="px-3 py-1.5 bg-white border border-slate-200 rounded text-xs font-bold text-slate-600 hover:bg-slate-100 flex items-center gap-1">
                      <FileSpreadsheet size={14} /> Export CSV
                  </button>
              </div>
          </div>
      );
  };

  // --- ANALYTICS MODAL ---
  const renderAnalyticsModal = () => {
      const activeAnnouncement = announcements.find(a => a.id === viewingAnalyticsId);
      if (!activeAnnouncement) return null;

      // Logic: Pending users = All Team Members who are NOT in readReceipts
      // Note: In a real app we'd match by User ID. For this mock, we'll match by Name or assume all team members are eligible.
      const seenUserIds = activeAnnouncement.readReceipts.map(r => r.userId);
      // For mock consistency, we can match by name if ID is missing in mock data, but assuming ID is preferred.
      // Mock Team IDs are numbers, App IDs are strings... let's match by name for the demo or convert.
      // Let's assume for the demo that if "Sarah Jenkins" is in receipts, she is seen.
      
      const seenNames = activeAnnouncement.readReceipts.map(r => r.userName);
      
      const pendingUsers = team.filter(member => !seenNames.includes(member.name));
      const seenUsers = team.filter(member => seenNames.includes(member.name));

      const isOld = new Date(activeAnnouncement.createdAt).getTime() < Date.now() - 86400000; // 24h

      return (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[80vh]">
                  <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                      <div>
                          <h3 className="font-bold text-slate-800">Broadcast Analytics</h3>
                          <p className="text-xs text-slate-500 truncate max-w-sm">{activeAnnouncement.message}</p>
                      </div>
                      <button onClick={() => setViewingAnalyticsId(null)} className="text-slate-400 hover:text-slate-600" aria-label="Close"><X size={20} /></button>
                  </div>
                  
                  <div className="grid grid-cols-2 h-full min-h-[300px]">
                      {/* SEEN COLUMN */}
                      <div className="border-r border-slate-100 flex flex-col">
                          <div className="p-3 bg-green-50 border-b border-green-100 text-green-700 font-bold text-xs flex justify-between uppercase tracking-wider">
                              <span>Seen ({seenUsers.length})</span>
                              <Eye size={14} />
                          </div>
                          <div className="flex-1 overflow-y-auto p-2">
                              {seenUsers.map(u => (
                                  <div key={u.id} className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-lg">
                                      <div className="w-6 h-6 bg-slate-200 rounded-full flex items-center justify-center text-[9px] font-bold text-slate-500">{u.avatar}</div>
                                      <span className="text-sm text-slate-700 font-medium">{u.name}</span>
                                  </div>
                              ))}
                              {seenUsers.length === 0 && <p className="text-xs text-slate-400 p-4 text-center">No views yet.</p>}
                          </div>
                      </div>

                      {/* PENDING COLUMN */}
                      <div className="flex flex-col">
                          <div className="p-3 bg-orange-50 border-b border-orange-100 text-orange-700 font-bold text-xs flex justify-between uppercase tracking-wider">
                              <span>Pending ({pendingUsers.length})</span>
                              <EyeOff size={14} />
                          </div>
                          <div className="flex-1 overflow-y-auto p-2">
                              {pendingUsers.map(u => (
                                  <div key={u.id} className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-lg">
                                      <div className="w-6 h-6 bg-slate-200 rounded-full flex items-center justify-center text-[9px] font-bold text-slate-500">{u.avatar}</div>
                                      <span className={`text-sm font-medium ${isOld ? 'text-red-500' : 'text-slate-500'}`}>{u.name}</span>
                                  </div>
                              ))}
                              {pendingUsers.length === 0 && <p className="text-xs text-slate-400 p-4 text-center">Everyone has seen this!</p>}
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      );
  };

  // Get next available slot for widget
  const getNextSlot = () => {
      if (!slots) return null;
      const now = new Date();
      const available = slots.filter(s => s.status === 'open' && new Date(`${s.date} ${s.time}`) > now);
      return available.sort((a,b) => new Date(`${a.date} ${a.time}`).getTime() - new Date(`${b.date} ${b.time}`).getTime())[0];
  };
  const nextSlot = getNextSlot();

  // Filter Active Broadcasts created by this manager
  const myActiveBroadcasts = announcements.filter(a => 
      a.level === 'company' && 
      a.companyId === currentUser?.companyId && 
      new Date(a.expiresAt) > new Date()
  );

  // --- CHART RENDERING HELPERS ---
  const renderChart = () => {
      const data = COMPARISON_DATA[graphRange];
      
      // Calculate dynamic max value (100 or 10% higher than max data)
      const allValues = [...data.team, ...data.companyAvg];
      const maxDataValue = Math.max(...allValues);
      const maxVal = Math.max(100, maxDataValue * 1.1);

      // SVG Dimensions (Higher resolution)
      const width = 800;
      const height = 300;
      const paddingX = 40;
      const paddingY = 40;

      // Coordinate Helpers
      const availableHeight = height - (paddingY * 2);
      const getCoordY = (val: number) => height - paddingY - (val / maxVal * availableHeight);

      // Benchmarks Y (mapped to scale)
      const eliteY = getCoordY(90);
      const dangerY = getCoordY(50);

      // Paths
      const teamPath = getGraphPath(data.team, maxVal, width, height, paddingX, paddingY);
      const avgPath = getGraphPath(data.companyAvg, maxVal, width, height, paddingX, paddingY);
      const areaPath = `${teamPath} L ${width - paddingX},${height - paddingY} L ${paddingX},${height - paddingY} Z`;

      return (
          <div className="relative">
              <div className="h-64 w-full relative">
                  <svg className="w-full h-full overflow-visible" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
                      <defs>
                          <linearGradient id="gradientTeam" x1="0" x2="0" y1="0" y2="1">
                              <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.3" />
                              <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.05" />
                          </linearGradient>
                      </defs>

                      {/* Benchmark: High Performance (90%) */}
                      <line x1={paddingX} y1={eliteY} x2={width - paddingX} y2={eliteY} stroke="#22c55e" strokeWidth="2" strokeDasharray="6 6" opacity="0.4" />
                      <text x={width - paddingX + 5} y={eliteY} className="text-[10px] fill-green-600 font-bold uppercase tracking-wide" dominantBaseline="middle" textAnchor="start">Success (90)</text>

                      {/* Benchmark: Risk (50%) */}
                      <line x1={paddingX} y1={dangerY} x2={width - paddingX} y2={dangerY} stroke="#ef4444" strokeWidth="2" strokeDasharray="6 6" opacity="0.4" />
                      <text x={width - paddingX + 5} y={dangerY} className="text-[10px] fill-red-500 font-bold uppercase tracking-wide" dominantBaseline="middle" textAnchor="start">Risk (50)</text>

                      {/* Company Avg Line (Background) */}
                      <MotionPath
                          d={avgPath}
                          fill="none"
                          stroke="#94a3b8" // Slate-400
                          strokeWidth="3"
                          strokeDasharray="8 8"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 1.5, ease: "easeInOut" }}
                          vectorEffect="non-scaling-stroke"
                      />

                      {/* Team Area Fill */}
                      <motion.path 
                          d={areaPath} 
                          fill="url(#gradientTeam)" 
                          stroke="none"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 1 }}
                      />

                      {/* Team Trend Line (Foreground) */}
                      <MotionPath
                          d={teamPath}
                          fill="none"
                          stroke="#4f46e5" // Indigo-600
                          strokeWidth="5"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 1.5, ease: "easeInOut" }}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="drop-shadow-sm"
                          vectorEffect="non-scaling-stroke"
                      />

                      {/* Risk Indicators - Drops > 20% */}
                      {data.team.map((val, i) => {
                          if (i === 0) return null;
                          const prev = data.team[i-1];
                          if (val < prev * 0.8) {
                              const stepX = (width - (paddingX * 2)) / (data.team.length - 1);
                              const cx = paddingX + (i * stepX);
                              const cy = getCoordY(val);
                              return (
                                  <g key={i} onMouseEnter={() => setHoveredRisk({ x: cx, y: cy, dateIndex: i })} onMouseLeave={() => setHoveredRisk(null)}>
                                      <circle cx={cx} cy={cy} r="8" fill="#ef4444" className="animate-pulse" />
                                      <foreignObject x={cx-6} y={cy-6} width="12" height="12">
                                          <div className="flex items-center justify-center w-full h-full">
                                              <AlertTriangle size={8} color="white" />
                                          </div>
                                      </foreignObject>
                                  </g>
                              );
                          }
                          return null;
                      })}

                      {/* X Axis Labels */}
                      {data.team.map((_, i) => {
                          // Only show some labels if many points
                          if (data.team.length > 10 && i % 5 !== 0) return null;
                          
                          const stepX = (width - (paddingX * 2)) / (data.team.length - 1);
                          const x = paddingX + (i * stepX);
                          const y = height - 10;
                          return (
                              <text key={i} x={x} y={y} className="text-[12px] fill-slate-400 font-medium" textAnchor="middle">
                                  {graphRange === 'week' ? `Day ${i+1}` : `${i+1}`}
                              </text>
                          );
                      })}
                  </svg>

                  {/* Tooltip */}
                  <AnimatePresence>
                      {hoveredRisk && (
                          <MotionDiv
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              style={{ 
                                  left: `${(hoveredRisk.x / width) * 100}%`, 
                                  top: `${(hoveredRisk.y / height) * 100}%` 
                              }}
                              className="absolute z-20 transform -translate-x-1/2 -translate-y-full pb-3 pointer-events-none"
                          >
                              <div className="bg-red-600 text-white text-xs p-2 rounded-lg shadow-lg whitespace-nowrap">
                                  <div className="font-bold flex items-center gap-1">
                                      <AlertTriangle size={12} /> High Risk Detected
                                  </div>
                                  <div className="opacity-90 text-[10px]">
                                      Sudden drop in engagement (-{Math.round((1 - (data.team[hoveredRisk.dateIndex] / data.team[hoveredRisk.dateIndex-1])) * 100)}%)
                                  </div>
                              </div>
                              <div className="w-2 h-2 bg-red-600 rotate-45 mx-auto -mt-1" />
                          </MotionDiv>
                      )}
                  </AnimatePresence>
              </div>
          </div>
      );
  };

  return (
    <div className="min-h-full pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                <div className="flex justify-between items-start w-full md:w-auto">
                    <div>
                        <h1 className="text-2xl font-black text-[#192f61] flex items-center gap-2">
                            <BarChart3 className="text-indigo-500" />
                            Command Center
                        </h1>
                        <p className="text-slate-500 text-sm">Real-time insights and management.</p>
                    </div>
                    {onLogout && (
                        <button 
                            onClick={onLogout}
                            className="md:hidden flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-rose-600 transition-colors bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-sm"
                        >
                            <LogOut size={14} />
                            Sign Out
                        </button>
                    )}
                </div>
                
                {/* Tab Navigation */}
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-200 overflow-x-auto w-full md:w-auto">
                        {TABS.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`
                                    px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap
                                    ${activeTab === tab.id 
                                        ? 'bg-[#192f61] text-white shadow-md' 
                                        : 'text-slate-500 hover:bg-slate-50'
                                    }
                                `}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                    {onLogout && (
                        <button 
                            onClick={onLogout}
                            className="hidden md:flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-rose-600 transition-colors bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm"
                        >
                            <LogOut size={16} />
                            Sign Out
                        </button>
                    )}
                </div>
            </div>

            <AnimatePresence mode="wait">
                
                {/* OVERVIEW TAB */}
                {activeTab === 'overview' && (
                    <MotionDiv 
                        key="overview"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-6"
                    >
                        {/* Internal Broadcast Widget */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                                    <Megaphone size={18} />
                                </div>
                                <h3 className="font-bold text-slate-800">Internal Broadcast</h3>
                            </div>
                            <div className="flex gap-4 mb-4">
                                <input 
                                    type="text" 
                                    placeholder="Type urgent message for your team..." 
                                    value={broadcastMessage}
                                    onChange={(e) => setBroadcastMessage(e.target.value)}
                                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                                />
                                <select 
                                    value={broadcastExpiry}
                                    onChange={(e) => setBroadcastExpiry(e.target.value)}
                                    className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 text-slate-600 font-bold"
                                >
                                    <option value="24h">24 Hours</option>
                                    <option value="48h">48 Hours</option>
                                    <option value="1week">1 Week</option>
                                </select>
                                <button 
                                    onClick={handleInternalBroadcast}
                                    disabled={!broadcastMessage}
                                    className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-bold text-sm transition-colors flex items-center gap-2 disabled:opacity-50"
                                >
                                    Broadcast <Send size={16} />
                                </button>
                            </div>

                            {/* Active Broadcasts List */}
                            {myActiveBroadcasts.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-slate-100">
                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Active Broadcasts</h4>
                                    <div className="space-y-2">
                                        {myActiveBroadcasts.map(b => (
                                            <div key={b.id} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                                                <div className="truncate flex-1 pr-4">
                                                    <p className="text-sm font-bold text-slate-700 truncate">{b.message}</p>
                                                    <p className="text-[10px] text-slate-400">Expires: {new Date(b.expiresAt).toLocaleDateString()}</p>
                                                </div>
                                                <button 
                                                    onClick={() => setViewingAnalyticsId(b.id)}
                                                    className="text-xs font-bold text-purple-600 hover:bg-purple-50 px-3 py-1.5 rounded-lg transition-colors border border-purple-100 flex items-center gap-1"
                                                >
                                                    <BarChart3 size={14} /> Analytics
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Booking Widget */}
                        <div className="bg-gradient-to-r from-indigo-900 to-[#192f61] rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                            <div className="relative z-10 flex justify-between items-center">
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="bg-white/20 p-1.5 rounded-lg">
                                            <Calendar size={18} />
                                        </div>
                                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-200">Consultant Access</span>
                                    </div>
                                    <h3 className="text-xl font-bold mb-1">Book 1-on-1 Strategy Session</h3>
                                    <p className="text-sm text-indigo-100 max-w-md">
                                        {nextSlot 
                                            ? `Next Available: ${new Date(nextSlot.date).toLocaleDateString('en-US', {weekday: 'short'})} at ${nextSlot.time}`
                                            : "Check availability for upcoming slots."}
                                    </p>
                                </div>
                                <button 
                                    onClick={() => setIsBookingModalOpen(true)}
                                    className="bg-white text-[#192f61] px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-indigo-50 transition-colors shadow-lg"
                                >
                                    Book Session
                                </button>
                            </div>
                            
                            {/* Background decoration */}
                            <div className="absolute right-0 top-0 h-full w-1/3 bg-white/5 skew-x-12" />
                        </div>

                        {/* KPI Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <MotionButton
                                whileHover={{ y: -4 }}
                                onClick={() => handleStatClick('scores')}
                                className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 text-left group"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                        <Activity size={20} />
                                    </div>
                                    <span className="text-xs font-bold text-green-500 flex items-center gap-1">
                                        <ArrowUpRight size={12} /> +12%
                                    </span>
                                </div>
                                <h3 className="text-2xl font-black text-slate-800">78.4</h3>
                                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Avg VisionScore</p>
                            </MotionButton>

                            <MotionButton
                                whileHover={{ y: -4 }}
                                onClick={() => handleStatClick('habits')}
                                className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 text-left group"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-2 bg-green-50 rounded-xl text-green-600 group-hover:bg-green-600 group-hover:text-white transition-colors">
                                        <CheckCircle2 size={20} />
                                    </div>
                                    <span className="text-xs font-bold text-green-500 flex items-center gap-1">
                                        <ArrowUpRight size={12} /> +8%
                                    </span>
                                </div>
                                <h3 className="text-2xl font-black text-slate-800">{logs.length}</h3>
                                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Habits Logged</p>
                            </MotionButton>

                            <MotionButton
                                whileHover={{ y: -4 }}
                                onClick={() => handleStatClick('crisis')}
                                className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 text-left group"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-2 bg-rose-50 rounded-xl text-rose-600 group-hover:bg-rose-600 group-hover:text-white transition-colors">
                                        <ShieldAlert size={20} />
                                    </div>
                                    <span className="text-xs font-bold text-rose-500">
                                        2 Pending
                                    </span>
                                </div>
                                <h3 className="text-2xl font-black text-slate-800">Alerts</h3>
                                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Service Recoveries</p>
                            </MotionButton>
                        </div>

                        {/* Detailed Stats Modal Overlay */}
                        {selectedStat && (
                            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                                <div className="w-full max-w-2xl">
                                    {renderDetailedStats()}
                                </div>
                            </div>
                        )}

                        {/* Activity Graph */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h3 className="font-bold text-slate-800">Diagnostic Trends</h3>
                                    <p className="text-xs text-slate-500">Benchmarked against company average.</p>
                                </div>
                                <div className="flex bg-slate-50 p-1 rounded-lg">
                                    <button 
                                        onClick={() => setGraphRange('week')} 
                                        className={`px-3 py-1 rounded text-xs font-bold transition-all ${graphRange === 'week' ? 'bg-white shadow-sm text-[#192f61]' : 'text-slate-400'}`}
                                    >
                                        Week
                                    </button>
                                    <button 
                                        onClick={() => setGraphRange('month')}
                                        className={`px-3 py-1 rounded text-xs font-bold transition-all ${graphRange === 'month' ? 'bg-white shadow-sm text-[#192f61]' : 'text-slate-400'}`}
                                    >
                                        Month
                                    </button>
                                </div>
                            </div>
                            
                            {/* Render Chart */}
                            {renderChart()}

                            {/* Actionable Insights Widget */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100">
                                <div className="bg-green-50 border border-green-100 p-3 rounded-xl flex gap-3 items-start">
                                    <div className="bg-green-100 p-1.5 rounded-lg text-green-700">
                                        <TrendingUp size={16} />
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-bold text-green-800 uppercase tracking-wide">Momentum</h4>
                                        <p className="text-xs text-slate-600 mt-1">Your team is 15% above the company average this week.</p>
                                    </div>
                                </div>

                                <div className="bg-red-50 border border-red-100 p-3 rounded-xl flex gap-3 items-start">
                                    <div className="bg-red-100 p-1.5 rounded-lg text-red-600">
                                        <ArrowDownRight size={16} />
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-bold text-red-800 uppercase tracking-wide">Retention Risk</h4>
                                        <p className="text-xs text-slate-600 mt-1">Budi Santoso (Engineering) hasn't logged in 4 days. Reach out?</p>
                                    </div>
                                </div>

                                <div className="bg-blue-50 border border-blue-100 p-3 rounded-xl flex gap-3 items-start">
                                    <div className="bg-blue-100 p-1.5 rounded-lg text-blue-600">
                                        <Award size={16} />
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-bold text-blue-800 uppercase tracking-wide">Top Performer</h4>
                                        <p className="text-xs text-slate-600 mt-1">Maria Gonzalez has achieved a 91 VisionScore. Consider a shout-out.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </MotionDiv>
                )}

                {/* TEAM TAB */}
                {activeTab === 'team' && (
                    <MotionDiv
                        key="team"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden"
                    >
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-slate-800">Team Roster</h3>
                            <button 
                                onClick={() => setIsAddingMember(true)}
                                className="bg-[#192f61] text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 hover:bg-[#122247]"
                            >
                                <UserPlus size={14} /> Add Member
                            </button>
                        </div>
                        
                        {/* Add Member Form */}
                        <AnimatePresence>
                            {isAddingMember && (
                                <MotionDiv 
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="bg-indigo-50 border-b border-indigo-100 overflow-hidden"
                                >
                                    <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                                        <input 
                                            type="text" 
                                            placeholder="Full Name" 
                                            value={newMemberName}
                                            onChange={(e) => setNewMemberName(e.target.value)}
                                            className="px-3 py-2 rounded-lg border border-indigo-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#192f61]"
                                        />
                                        <input 
                                            type="email" 
                                            placeholder="Email Address" 
                                            value={newMemberEmail}
                                            onChange={(e) => setNewMemberEmail(e.target.value)}
                                            className="px-3 py-2 rounded-lg border border-indigo-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#192f61]"
                                        />
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={handleAddMember}
                                                className="bg-green-600 text-white px-4 py-2 rounded-lg text-xs font-bold flex-1"
                                            >
                                                Save
                                            </button>
                                            <button 
                                                onClick={() => setIsAddingMember(false)}
                                                className="bg-white text-slate-600 border border-slate-200 px-4 py-2 rounded-lg text-xs font-bold"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                </MotionDiv>
                            )}
                        </AnimatePresence>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-white text-slate-500 font-bold uppercase text-[10px] border-b border-slate-100">
                                    <tr>
                                        <th className="px-6 py-4">Employee</th>
                                        <th className="px-6 py-4">Role</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">VisionScore</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {team.map(member => (
                                        <tr key={member.id} className="hover:bg-slate-50/50 transition-colors group">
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
                                            <td className="px-6 py-4 text-slate-600">{member.role}</td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${member.status === 'active' ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-500'}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${member.status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-slate-400'}`} />
                                                    {member.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-full max-w-[60px] h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                        <div className="h-full bg-[#192f61]" style={{ width: `${member.visionScore}%` }} />
                                                    </div>
                                                    <span className="text-xs font-bold text-[#192f61]">{member.visionScore}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button 
                                                    onClick={() => handleRemoveMember(member.id)}
                                                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </MotionDiv>
                )}

                {/* LOGS TAB */}
                {activeTab === 'logs' && (
                    <MotionDiv
                        key="logs"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-4"
                    >
                        {/* Search & Filter */}
                        <div className="flex gap-2 mb-4">
                            <div className="relative flex-1">
                                <input 
                                    type="text" 
                                    placeholder="Search logs by name or habit..." 
                                    value={logSearch}
                                    onChange={(e) => setLogSearch(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-[#192f61] focus:outline-none"
                                />
                                <Search size={16} className="absolute left-3 top-3 text-slate-400" />
                            </div>
                        </div>

                        <div className="space-y-3">
                            {filteredLogs.map(log => (
                                <div key={log.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
                                    <div className="flex justify-between items-start mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                                                {log.userAvatar}
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-sm text-slate-800">{log.userName}</h4>
                                                <p className="text-[10px] text-slate-500">{new Date(log.timestamp).toLocaleString()} • {log.userRole}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={`text-[10px] font-bold px-2 py-1 rounded-full bg-slate-100 text-slate-500 uppercase tracking-wide`}>
                                                {log.status}
                                            </span>
                                            {/* Log Actions */}
                                            <div className="flex items-center gap-1">
                                                <button 
                                                    onClick={() => handleEditLog(log.id, log.entryText)}
                                                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                    title="Edit Log"
                                                >
                                                    <Pencil size={14} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDeleteLog(log.id)}
                                                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                                    title="Delete Log"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                                {log.status === 'pending' && (
                                                    <button 
                                                        onClick={() => markLogReviewed(log.id)}
                                                        className="text-green-600 hover:bg-green-50 p-1.5 rounded-full transition-colors"
                                                        title="Mark Reviewed"
                                                    >
                                                        <CheckCircle2 size={18} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pl-13 ml-13 mb-4">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-xs font-bold text-[#192f61] bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                                                {log.cardCategory}
                                            </span>
                                            <span className="text-xs font-semibold text-slate-700">{log.cardTitle}</span>
                                        </div>
                                        {editingLog?.id === log.id ? (
                                            <div className="space-y-2">
                                                <textarea 
                                                    value={editingLog.text}
                                                    onChange={(e) => setEditingLog({...editingLog, text: e.target.value})}
                                                    className="w-full text-sm text-slate-600 bg-white p-3 rounded-lg border border-indigo-200 focus:ring-2 focus:ring-indigo-500 outline-none min-h-[80px]"
                                                />
                                                <div className="flex justify-end gap-2">
                                                    <button onClick={() => setEditingLog(null)} className="text-xs font-bold text-slate-500 px-3 py-1.5 hover:bg-slate-100 rounded-lg">Cancel</button>
                                                    <button onClick={handleSaveEditedLog} className="text-xs font-bold text-white bg-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-700">Save Changes</button>
                                                </div>
                                            </div>
                                        ) : (
                                            <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg italic border-l-4 border-indigo-200">
                                                "{log.entryText}"
                                            </p>
                                        )}
                                    </div>

                                    {/* Manager Actions */}
                                    <div className="flex items-center gap-4 pt-3 border-t border-slate-100">
                                        <button 
                                            onClick={() => toggleLikeLog(log.id)}
                                            className={`flex items-center gap-1.5 text-xs font-bold transition-colors ${log.isLiked ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'}`}
                                        >
                                            <Heart size={14} className={log.isLiked ? 'fill-rose-500' : ''} />
                                            Like
                                        </button>
                                        
                                        <button 
                                            onClick={() => setCommentingLogId(commentingLogId === log.id ? null : log.id)}
                                            className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors"
                                        >
                                            <MessageCircle size={14} />
                                            Comment
                                        </button>

                                        <button 
                                            onClick={() => handleShareToTribe(log)}
                                            disabled={log.isSharedToFeed}
                                            className={`flex items-center gap-1.5 text-xs font-bold transition-colors ${log.isSharedToFeed ? 'text-green-600 cursor-default' : 'text-slate-400 hover:text-indigo-600'}`}
                                        >
                                            {log.isSharedToFeed ? <Check size={14} /> : <Share2 size={14} />}
                                            {log.isSharedToFeed ? 'Shared' : 'Share to Tribe'}
                                        </button>
                                    </div>

                                    {/* Comments Section */}
                                    {(commentingLogId === log.id || (log.managerComments && log.managerComments.length > 0)) && (
                                        <div className="mt-3 bg-slate-50 p-3 rounded-xl animate-in fade-in slide-in-from-top-2">
                                            {log.managerComments && log.managerComments.length > 0 && (
                                                <div className="space-y-2 mb-3">
                                                    {log.managerComments.map((comment, idx) => (
                                                        <div key={idx} className="flex gap-2 items-start group">
                                                            <div className="w-1 bg-[#192f61] h-full rounded-full self-stretch" />
                                                            <div className="flex-1">
                                                                {editingComment?.logId === log.id && editingComment.index === idx ? (
                                                                    <div className="flex gap-2">
                                                                        <input 
                                                                            type="text" 
                                                                            value={editingComment.text}
                                                                            onChange={(e) => setEditingComment({...editingComment, text: e.target.value})}
                                                                            className="flex-1 text-xs p-1 border rounded"
                                                                        />
                                                                        <button onClick={handleSaveEditedComment} className="text-green-600"><Check size={12}/></button>
                                                                    </div>
                                                                ) : (
                                                                    <p className="text-xs text-slate-600 font-medium">{comment}</p>
                                                                )}
                                                            </div>
                                                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <button onClick={() => handleEditComment(log.id, idx, comment)} className="text-slate-400 hover:text-blue-500"><Pencil size={10} /></button>
                                                                <button onClick={() => handleDeleteComment(log.id, idx)} className="text-slate-400 hover:text-red-500" aria-label="Delete comment"><X size={10} /></button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                            
                                            {commentingLogId === log.id && (
                                                <div className="flex gap-2">
                                                    <input 
                                                        type="text" 
                                                        placeholder="Write feedback..." 
                                                        value={commentText}
                                                        onChange={(e) => setCommentText(e.target.value)}
                                                        className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-[#192f61]"
                                                        autoFocus
                                                    />
                                                    <button 
                                                        onClick={() => handleAddComment(log.id)}
                                                        className="bg-[#192f61] text-white p-2 rounded-lg hover:bg-[#122247]"
                                                    >
                                                        <Send size={14} />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </MotionDiv>
                )}

                {/* REWARDS TAB */}
                {activeTab === 'rewards' && (
                    <MotionDiv
                        key="rewards"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-6"
                    >
                        {/* Config Section */}
                        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="font-bold text-slate-800 text-sm">Shop Configuration</h3>
                                    <p className="text-xs text-slate-500">Manage notification emails for redemption requests.</p>
                                </div>
                                <button 
                                    onClick={() => setIsEditingEmails(!isEditingEmails)}
                                    className="text-indigo-600 text-xs font-bold hover:underline"
                                >
                                    {isEditingEmails ? 'Done' : 'Edit Emails'}
                                </button>
                            </div>
                            
                            <div className="flex flex-wrap gap-2 mb-3">
                                {configuredEmails.map(email => (
                                    <div key={email} className="flex items-center gap-1 bg-indigo-50 text-indigo-700 px-2 py-1 rounded text-xs font-bold border border-indigo-100">
                                        <Mail size={12} />
                                        {email}
                                        {isEditingEmails && (
                                            <button onClick={() => handleRemoveAdminEmail(email)} className="hover:text-indigo-900" aria-label="Remove email"><X size={12}/></button>
                                        )}
                                    </div>
                                ))}
                                {configuredEmails.length === 0 && (
                                    <span className="text-xs text-slate-400 italic">No admin emails configured.</span>
                                )}
                            </div>

                            {isEditingEmails && (
                                <div className="flex gap-2">
                                    <input 
                                        type="email" 
                                        placeholder="Add admin email..." 
                                        value={emailInput}
                                        onChange={(e) => setEmailInput(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleAddAdminEmail()}
                                        className="flex-1 text-sm px-3 py-2 rounded-lg border border-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                                    />
                                    <button 
                                        onClick={(e) => handleAddAdminEmail(e)}
                                        className="bg-indigo-600 text-white px-3 py-2 rounded-lg text-xs font-bold"
                                    >
                                        Add
                                    </button>
                                    <button 
                                        onClick={handleSaveConfig}
                                        className="bg-green-600 text-white px-3 py-2 rounded-lg text-xs font-bold ml-auto flex items-center gap-1"
                                    >
                                        {saveStatus === 'saved' ? <Check size={14}/> : 'Save'}
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="flex bg-slate-100 p-1 rounded-lg w-fit mb-4">
                            <button 
                                onClick={() => setRewardSubTab('inventory')}
                                className={`px-4 py-2 rounded-md text-xs font-bold transition-all ${rewardSubTab === 'inventory' ? 'bg-white shadow-sm text-[#192f61]' : 'text-slate-500'}`}
                            >
                                Inventory
                            </button>
                            <button 
                                onClick={() => setRewardSubTab('requests')}
                                className={`px-4 py-2 rounded-md text-xs font-bold transition-all ${rewardSubTab === 'requests' ? 'bg-white shadow-sm text-[#192f61]' : 'text-slate-500'} flex items-center gap-2`}
                            >
                                Requests
                                {redemptionRequests.filter(r => r.status === 'pending').length > 0 && (
                                    <span className="bg-red-500 text-white text-[9px] px-1.5 py-0.5 rounded-full">
                                        {redemptionRequests.filter(r => r.status === 'pending').length}
                                    </span>
                                )}
                            </button>
                        </div>

                        {rewardSubTab === 'inventory' ? (
                            <div>
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-bold text-slate-700">Active Rewards</h3>
                                    <button 
                                        onClick={() => setIsAddingReward(true)}
                                        className="bg-[#192f61] text-white px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-2 hover:bg-[#122247]"
                                    >
                                        <PlusCircle size={14} /> Add Item
                                    </button>
                                </div>

                                {/* Add Item Form */}
                                <AnimatePresence>
                                    {isAddingReward && (
                                        <MotionDiv 
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="bg-white border border-indigo-100 rounded-xl p-4 mb-6 shadow-sm overflow-hidden"
                                        >
                                            <h4 className="font-bold text-sm text-[#192f61] mb-3">New Reward Item</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                                <input 
                                                    type="text" 
                                                    placeholder="Item Title (e.g. Free Lunch)"
                                                    value={newReward.title}
                                                    onChange={(e) => setNewReward({...newReward, title: e.target.value})}
                                                    className="px-3 py-2 rounded-lg border border-slate-200 text-sm w-full"
                                                />
                                                <div className="relative">
                                                    <input 
                                                        type="number" 
                                                        placeholder="Cost (XP)"
                                                        value={newReward.cost}
                                                        onChange={(e) => setNewReward({...newReward, cost: parseInt(e.target.value)})}
                                                        className="px-3 py-2 pl-8 rounded-lg border border-slate-200 text-sm w-full"
                                                    />
                                                    <span className="absolute left-3 top-2 text-slate-400 text-xs font-bold">XP</span>
                                                </div>
                                            </div>
                                            
                                            <div className="mb-4">
                                                <div className="flex gap-4 mb-2">
                                                    <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                                                        <input 
                                                            type="radio" 
                                                            checked={rewardImageType === 'icon'} 
                                                            onChange={() => setRewardImageType('icon')}
                                                            className="accent-[#192f61]" 
                                                        /> 
                                                        Use Icon
                                                    </label>
                                                    <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                                                        <input 
                                                            type="radio" 
                                                            checked={rewardImageType === 'image'} 
                                                            onChange={() => setRewardImageType('image')}
                                                            className="accent-[#192f61]" 
                                                        /> 
                                                        Upload Image
                                                    </label>
                                                </div>

                                                {rewardImageType === 'icon' ? (
                                                    <div className="flex flex-wrap gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 max-h-32 overflow-y-auto custom-scrollbar">
                                                        {Object.keys(ICON_MAP).map(iconKey => (
                                                            <button
                                                                key={iconKey}
                                                                onClick={() => setNewReward({...newReward, icon: iconKey})}
                                                                className={`p-2 rounded-lg hover:bg-white transition-all ${newReward.icon === iconKey ? 'bg-[#192f61] text-white shadow-md' : 'text-slate-500'}`}
                                                            >
                                                                {renderIcon(iconKey, "w-5 h-5")}
                                                            </button>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-4">
                                                        <div 
                                                            onClick={() => fileInputRef.current?.click()}
                                                            className="w-20 h-20 bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-center cursor-pointer hover:bg-slate-100 transition-colors"
                                                        >
                                                            {newReward.imageUrl ? (
                                                                <img src={newReward.imageUrl} alt="Preview" className="w-full h-full object-cover rounded-lg" />
                                                            ) : (
                                                                <ImageIcon size={24} className="text-slate-400" />
                                                            )}
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className="text-xs text-slate-500 mb-2">Upload a photo of the actual reward (optional).</p>
                                                            <input 
                                                                type="file" 
                                                                ref={fileInputRef}
                                                                onChange={handleImageUpload}
                                                                accept="image/*"
                                                                className="hidden"
                                                            />
                                                            <button 
                                                                onClick={() => fileInputRef.current?.click()}
                                                                className="text-xs font-bold text-indigo-600 hover:underline"
                                                            >
                                                                Choose File
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => setIsAddingReward(false)} className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 rounded-lg">Cancel</button>
                                                <button onClick={handleAddReward} className="px-4 py-2 text-xs font-bold text-white bg-[#192f61] rounded-lg hover:bg-[#122247]">Add to Inventory</button>
                                            </div>
                                        </MotionDiv>
                                    )}
                                </AnimatePresence>

                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                    {rewardsInventory.map(reward => (
                                        <div key={reward.id} className="bg-white rounded-xl border border-slate-200 p-4 relative group">
                                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {rewardToDelete === reward.id ? (
                                                    <div className="flex items-center gap-1 bg-white shadow-lg p-1 rounded-lg border border-red-100">
                                                        <button onClick={confirmDeleteReward} className="text-red-600 text-xs font-bold px-2 py-1 bg-red-50 rounded hover:bg-red-100">Confirm</button>
                                                        <button onClick={() => setRewardToDelete(null)} className="text-slate-400 p-1 hover:text-slate-600" aria-label="Cancel delete"><X size={14}/></button>
                                                    </div>
                                                ) : (
                                                    <button onClick={() => initiateDeleteReward(reward.id)} className="p-1.5 bg-white text-slate-400 hover:text-red-500 rounded-lg shadow-sm border border-slate-100 hover:border-red-100">
                                                        <Trash2 size={14} />
                                                    </button>
                                                )}
                                            </div>
                                            
                                            <div className="flex items-center gap-3 mb-3">
                                                <div className="w-12 h-12 bg-slate-50 rounded-lg flex items-center justify-center">
                                                    {reward.imageUrl ? (
                                                        <img src={reward.imageUrl} alt="" className="w-full h-full object-cover rounded-lg" />
                                                    ) : (
                                                        renderIcon(reward.icon, "text-[#192f61] w-6 h-6")
                                                    )}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm text-slate-800">{reward.title}</h4>
                                                    <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">{reward.cost} XP</span>
                                                </div>
                                            </div>
                                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{reward.type}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div>
                                <h3 className="font-bold text-slate-700 mb-4">Redemption Requests</h3>
                                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-100">
                                            <tr>
                                                <th className="px-6 py-4">Employee</th>
                                                <th className="px-6 py-4">Reward</th>
                                                <th className="px-6 py-4">Requested</th>
                                                <th className="px-6 py-4">Status</th>
                                                <th className="px-6 py-4 text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {redemptionRequests.map(req => (
                                                <tr key={req.id}>
                                                    <td className="px-6 py-4 font-bold text-slate-700">{req.userName} <span className="block text-xs font-normal text-slate-400">{req.userRole}</span></td>
                                                    <td className="px-6 py-4">{req.rewardTitle} <span className="block text-xs text-slate-400">{req.cost} XP</span></td>
                                                    <td className="px-6 py-4 text-slate-500">{req.requestedAt}</td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${req.status === 'pending' ? 'bg-orange-50 text-orange-600' : 'bg-green-50 text-green-600'}`}>
                                                            {req.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        {req.status === 'pending' && (
                                                            <button 
                                                                onClick={() => openDeliveryModal(req)}
                                                                className="bg-[#192f61] text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-[#122247] shadow-sm"
                                                            >
                                                                Fulfill
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                            {redemptionRequests.length === 0 && (
                                                <tr>
                                                    <td colSpan={5} className="px-6 py-8 text-center text-slate-400">No active requests.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </MotionDiv>
                )}

            </AnimatePresence>

            {/* DELIVERY EMAIL MODAL */}
            <AnimatePresence>
                {deliveryModalOpen && selectedRequest && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <MotionDiv 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden"
                        >
                            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                    <Mail size={18} className="text-[#192f61]" />
                                    Deliver Reward
                                </h3>
                                <button onClick={() => setDeliveryModalOpen(false)} className="text-slate-400 hover:text-slate-600" aria-label="Close"><X size={20}/></button>
                            </div>
                            <div className="p-6">
                                <div className="mb-4 space-y-3">
                                    <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase">To</label>
                                        <div className="text-sm font-medium text-slate-800">{selectedRequest.userName} ({selectedRequest.email})</div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase">Subject</label>
                                        <input 
                                            type="text" 
                                            value={emailSubject} 
                                            onChange={(e) => setEmailSubject(e.target.value)}
                                            className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#192f61]"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase">Message</label>
                                        <textarea 
                                            value={emailBody} 
                                            onChange={(e) => setEmailBody(e.target.value)}
                                            rows={6}
                                            className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#192f61] resize-none font-mono"
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-end gap-3">
                                    <button 
                                        onClick={() => setDeliveryModalOpen(false)}
                                        className="px-4 py-2 text-slate-500 font-bold text-xs hover:bg-slate-50 rounded-lg"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        onClick={handleSendDelivery}
                                        disabled={sendingEmail}
                                        className="bg-green-600 text-white px-6 py-2 rounded-lg text-xs font-bold hover:bg-green-700 flex items-center gap-2 disabled:opacity-70"
                                    >
                                        {sendingEmail ? 'Sending...' : (
                                            <>
                                                <Send size={14} /> Send & Mark Delivered
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </MotionDiv>
                    </div>
                )}
            </AnimatePresence>

            {/* ANALYTICS MODAL */}
            {viewingAnalyticsId && renderAnalyticsModal()}

            {/* BOOKING MODAL */}
            {onBookSlot && (
                <BookingModal 
                    isOpen={isBookingModalOpen}
                    onClose={() => setIsBookingModalOpen(false)}
                    slots={slots}
                    onBookSlot={(slotId) => onBookSlot(slotId, currentUser?.name || 'Manager', 'Merusaka')}
                />
            )}
    </div>
  );
};

export default ManagerDashboard;
