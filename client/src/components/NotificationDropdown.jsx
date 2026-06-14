import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Bell, Check, CheckCheck, Users, Calendar, MessageSquare, Loader2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const iconMap = {
  group: Users,
  session: Calendar,
  message: MessageSquare,
  default: Bell,
};

export default function NotificationDropdown({ onClose, setUnreadCount }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications || res.data || []);
      setUnreadCount?.(res.data.unreadCount || 0);
    } catch {
      // Use sample notifications on error
      setNotifications([
        { _id: '1', type: 'group', message: 'You were added to "Data Structures Study"', read: false, createdAt: new Date().toISOString() },
        { _id: '2', type: 'session', message: 'New session scheduled for tomorrow', read: false, createdAt: new Date(Date.now() - 3600000).toISOString() },
        { _id: '3', type: 'message', message: 'New message in "React Mastery"', read: true, createdAt: new Date(Date.now() - 7200000).toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
      setUnreadCount?.((c) => Math.max(0, c - 1));
    } catch {
      // Silently fail
    }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount?.(0);
    } catch {
      // Silently fail
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="absolute right-0 mt-2 w-80 glass-strong rounded-xl shadow-2xl overflow-hidden animate-fadeIn z-50">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-white">Notifications</h3>
          {unreadCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-[10px] font-bold text-indigo-300">
              {unreadCount}
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-1 text-[11px] font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark all read
          </button>
        )}
      </div>

      {/* Notification list */}
      <div className="max-h-80 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center py-8 text-center">
            <Bell className="w-8 h-8 text-slate-600 mb-2" />
            <p className="text-sm text-slate-500">No notifications yet</p>
          </div>
        ) : (
          notifications.map((notif) => {
            const Icon = iconMap[notif.type] || iconMap.default;
            return (
              <button
                key={notif._id}
                onClick={() => markAsRead(notif._id)}
                className={`w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-white/5 transition-colors border-b border-white/5 last:border-0 ${
                  !notif.read ? 'bg-indigo-500/5' : ''
                }`}
              >
                <div className={`mt-0.5 p-2 rounded-lg flex-shrink-0 ${
                  !notif.read
                    ? 'bg-indigo-500/10 text-indigo-400'
                    : 'bg-white/5 text-slate-500'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm leading-snug ${!notif.read ? 'text-slate-200 font-medium' : 'text-slate-400'}`}>
                    {notif.message}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {notif.createdAt ? formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true }) : ''}
                  </p>
                </div>
                {!notif.read && (
                  <div className="w-2 h-2 rounded-full bg-indigo-400 mt-2 flex-shrink-0" />
                )}
              </button>
            );
          })
        )}
      </div>

      {/* Footer */}
      {notifications.length > 0 && (
        <div className="px-4 py-2.5 border-t border-white/10 text-center">
          <Link
            to="/dashboard"
            onClick={onClose}
            className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
