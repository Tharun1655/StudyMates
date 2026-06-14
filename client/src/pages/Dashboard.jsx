import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import GroupCard from '../components/GroupCard';
import SessionCard from '../components/SessionCard';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Bell,
  ArrowRight,
  PlusCircle,
  Search,
  Loader2,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function Dashboard() {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [groupsRes, sessionsRes, notifsRes] = await Promise.allSettled([
        api.get('/groups?mine=true'),
        api.get('/sessions/upcoming'),
        api.get('/notifications'),
      ]);

      if (groupsRes.status === 'fulfilled') {
        setGroups(groupsRes.value.data.groups || groupsRes.value.data || []);
      }
      if (sessionsRes.status === 'fulfilled') {
        setSessions(sessionsRes.value.data.sessions || sessionsRes.value.data || []);
      }
      if (notifsRes.status === 'fulfilled') {
        setNotifications(notifsRes.value.data.notifications || notifsRes.value.data || []);
      }
    } catch {
      // Silent fail — dashboard sections will show empty
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 animate-fadeIn">
          <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
          <p className="text-slate-400 text-sm">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Welcome header */}
        <div className="mb-10 animate-fadeInUp">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span className="text-sm font-medium text-indigo-400">Dashboard</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
            Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0] || 'Student'}</span>
          </h1>
          <p className="text-slate-400">Here's what's happening with your study groups.</p>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          {[
            { label: 'My Groups', value: groups.length, icon: Users, gradient: 'from-indigo-500 to-violet-500', glow: 'shadow-indigo-500/20' },
            { label: 'Upcoming Sessions', value: sessions.length, icon: Calendar, gradient: 'from-teal-500 to-cyan-500', glow: 'shadow-teal-500/20' },
            { label: 'Notifications', value: notifications.filter((n) => !n.read).length, icon: Bell, gradient: 'from-pink-500 to-rose-500', glow: 'shadow-pink-500/20' },
          ].map((stat, i) => (
            <div
              key={i}
              className="glass rounded-xl p-5 hover-lift transition-all animate-fadeInUp"
              style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'both' }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400 font-medium">{stat.label}</p>
                  <p className="text-3xl font-black text-white mt-1">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${stat.gradient} flex items-center justify-center shadow-lg ${stat.glow}`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: My Groups (2 columns) */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-400" />
                My Groups
              </h2>
              <div className="flex items-center gap-2">
                <Link
                  to="/groups"
                  className="flex items-center gap-1 text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  <Search className="w-4 h-4" />
                  Discover
                </Link>
                <Link
                  to="/groups/create"
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium text-white gradient-primary hover:opacity-90 transition-opacity"
                >
                  <PlusCircle className="w-4 h-4" />
                  Create
                </Link>
              </div>
            </div>

            {groups.length === 0 ? (
              <div className="glass rounded-2xl p-10 text-center animate-fadeIn">
                <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-8 h-8 text-indigo-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">No groups yet</h3>
                <p className="text-sm text-slate-400 mb-5">Join a study group or create your own to get started!</p>
                <div className="flex items-center justify-center gap-3">
                  <Link
                    to="/groups"
                    className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white gradient-accent hover:opacity-90 transition-opacity"
                  >
                    Browse Groups
                  </Link>
                  <Link
                    to="/groups/create"
                    className="px-5 py-2.5 rounded-lg text-sm font-semibold text-slate-300 glass hover:bg-white/10 transition-all"
                  >
                    Create One
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {groups.slice(0, 6).map((group, i) => (
                  <div
                    key={group._id || i}
                    className="animate-fadeInUp"
                    style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'both' }}
                  >
                    <GroupCard group={group} isMember />
                  </div>
                ))}
              </div>
            )}

            {groups.length > 6 && (
              <div className="text-center mt-4">
                <Link to="/groups" className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors">
                  View all groups →
                </Link>
              </div>
            )}
          </div>

          {/* Right sidebar */}
          <div className="space-y-8">
            {/* Upcoming Sessions */}
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-teal-400" />
                Upcoming Sessions
              </h2>
              {sessions.length === 0 ? (
                <div className="glass rounded-xl p-6 text-center">
                  <Calendar className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                  <p className="text-sm text-slate-500">No upcoming sessions</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {sessions.slice(0, 3).map((session, i) => (
                    <div key={session._id || i} className="animate-fadeInUp" style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'both' }}>
                      <SessionCard session={session} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Notifications */}
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                <Bell className="w-5 h-5 text-pink-400" />
                Recent Notifications
              </h2>
              {notifications.length === 0 ? (
                <div className="glass rounded-xl p-6 text-center">
                  <Bell className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                  <p className="text-sm text-slate-500">No notifications</p>
                </div>
              ) : (
                <div className="glass rounded-xl overflow-hidden divide-y divide-white/5">
                  {notifications.slice(0, 5).map((notif, i) => (
                    <div
                      key={notif._id || i}
                      className={`px-4 py-3 text-sm transition-colors hover:bg-white/5 ${!notif.read ? 'bg-indigo-500/5' : ''}`}
                    >
                      <p className={`leading-snug ${!notif.read ? 'text-slate-200 font-medium' : 'text-slate-400'}`}>
                        {notif.message}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        {notif.createdAt ? formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true }) : ''}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
