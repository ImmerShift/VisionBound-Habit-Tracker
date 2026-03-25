
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, CheckCircle, Info, AlertTriangle, AlertCircle, Check, ChevronRight, Zap, Heart, Book } from 'lucide-react';
import { AppNotification } from '../types';
import { useNotifications } from '../contexts/NotificationContext';

interface NotificationsViewProps {
  onNavigate: (tab: string) => void;
}

const NotificationsView: React.FC<NotificationsViewProps> = ({ 
  onNavigate 
}) => {
  const { notifications, markAsRead: onMarkRead, markAllAsRead: onMarkAllRead } = useNotifications();
  
  // Sort by Newest First
  const sortedNotifications = [...notifications].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const getIcon = (note: AppNotification) => {
    // Check specific icon override first
    if (note.icon === 'zap') return <Zap size={20} className="text-orange-500 fill-orange-500" />;
    if (note.icon === 'heart') return <Heart size={20} className="text-pink-500 fill-pink-500" />;
    if (note.icon === 'book') return <Book size={20} className="text-indigo-500" />;

    // Fallback to type-based icons
    switch (note.type) {
      case 'success': return <CheckCircle size={20} className="text-green-500" />;
      case 'warning': return <AlertTriangle size={20} className="text-orange-500" />;
      case 'alert': return <AlertCircle size={20} className="text-red-500" />;
      default: return <Info size={20} className="text-blue-500" />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
        case 'success': return 'bg-green-50';
        case 'warning': return 'bg-orange-50';
        case 'alert': return 'bg-red-50';
        default: return 'bg-blue-50';
    }
  };

  const handleNotificationClick = (notification: AppNotification) => {
      onMarkRead(notification.id);
      if (notification.link) {
          onNavigate(notification.link);
      }
  };

  const hasUnread = notifications.some(n => !n.isRead);

  return (
    <div className="min-h-full pb-20">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
           <h1 className="text-2xl font-black text-[#192f61] flex items-center gap-2">
              <Bell className="text-indigo-500 fill-indigo-100" />
              Notifications
           </h1>
           <p className="text-slate-500 text-sm">Stay updated with your team and progress.</p>
        </div>
        {hasUnread && (
            <button 
                onClick={onMarkAllRead}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
                <Check size={14} /> Mark all read
            </button>
        )}
      </div>

      {sortedNotifications.length > 0 ? (
          <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                  {sortedNotifications.map((note) => (
                      <motion.div
                          key={note.id}
                          layout
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          onClick={() => handleNotificationClick(note)}
                          className={`
                              relative p-4 rounded-xl border transition-all cursor-pointer group
                              ${note.isRead 
                                  ? 'bg-slate-50 border-slate-100 hover:bg-white hover:shadow-sm' 
                                  : 'bg-white border-indigo-100 shadow-sm hover:shadow-md'
                              }
                          `}
                      >
                          {/* Unread Indicator */}
                          {!note.isRead && (
                              <div className="absolute top-4 right-4 w-2 h-2 bg-blue-500 rounded-full" />
                          )}

                          <div className="flex gap-4">
                              {/* Icon Container */}
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${getBgColor(note.type)}`}>
                                  {getIcon(note)}
                              </div>

                              {/* Content */}
                              <div className="flex-1 pr-4">
                                  <h3 className={`text-sm mb-1 ${note.isRead ? 'font-semibold text-slate-700' : 'font-bold text-slate-900'}`}>
                                      {note.title}
                                  </h3>
                                  <p className={`text-xs leading-relaxed ${note.isRead ? 'text-slate-500' : 'text-slate-600'}`}>
                                      {note.message}
                                  </p>
                                  <p className="text-[10px] text-slate-400 mt-2 font-medium uppercase tracking-wide">
                                      {new Date(note.createdAt).toLocaleDateString()} • {new Date(note.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </p>
                              </div>

                              {/* Chevron for Action */}
                              {note.link && (
                                  <div className="self-center text-slate-300 group-hover:text-slate-500 transition-colors">
                                      <ChevronRight size={18} />
                                  </div>
                              )}
                          </div>
                      </motion.div>
                  ))}
              </AnimatePresence>
          </div>
      ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                  <Bell size={32} className="text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-600 mb-1">All caught up!</h3>
              <p className="text-slate-400 text-sm">You have no new notifications.</p>
          </div>
      )}
    </div>
  );
};

export default NotificationsView;
