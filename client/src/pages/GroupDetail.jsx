import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ChatPanel from '../components/ChatPanel';
import SessionCard from '../components/SessionCard';
import {
  Users,
  Calendar,
  MessageSquare,
  Settings,
  Tag,
  Lock,
  Globe,
  Crown,
  PlusCircle,
  Loader2,
  ArrowLeft,
  UserPlus,
  Clock,
  X,
} from 'lucide-react';

export default function GroupDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [group, setGroup] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('chat');
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [sessionForm, setSessionForm] = useState({
    title: '',
    description: '',
    date: '',
    startTime: '',
    endTime: '',
    location: '',
    type: 'online',
  });
  const [creatingSession, setCreatingSession] = useState(false);

  useEffect(() => {
    fetchGroupData();
  }, [id]);

  const fetchGroupData = async () => {
    try {
      const [groupRes, sessionsRes] = await Promise.allSettled([
        api.get(`/groups/${id}`),
        api.get(`/sessions/${id}`),
      ]);

      if (groupRes.status === 'fulfilled') {
        setGroup(groupRes.value.data.group || groupRes.value.data);
      }
      if (sessionsRes.status === 'fulfilled') {
        setSessions(sessionsRes.value.data.sessions || sessionsRes.value.data || []);
      }
    } catch {
      // Silent fail
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    if (!sessionForm.title.trim() || !sessionForm.date) return;

    setCreatingSession(true);
    try {
      const start = new Date(`${sessionForm.date}T${sessionForm.startTime || '00:00'}:00`);
      const end = new Date(`${sessionForm.date}T${sessionForm.endTime || '00:00'}:00`);

      const res = await api.post('/sessions', {
        groupId: id,
        title: sessionForm.title.trim(),
        description: sessionForm.description.trim(),
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        location: sessionForm.location.trim(),
        type: sessionForm.type,
      });
      const newSession = res.data.session || res.data;
      setSessions((prev) => [newSession, ...prev]);
      setShowSessionForm(false);
      setSessionForm({ title: '', description: '', date: '', startTime: '', endTime: '', location: '', type: 'online' });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create session');
    } finally {
      setCreatingSession(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 animate-fadeIn">
          <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
          <p className="text-slate-400 text-sm">Loading group...</p>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="glass rounded-2xl p-10 text-center max-w-md animate-fadeIn">
          <h2 className="text-xl font-bold text-white mb-2">Group not found</h2>
          <p className="text-sm text-slate-400 mb-4">This group may have been deleted or doesn't exist.</p>
          <Link to="/groups" className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors">
            ← Back to groups
          </Link>
        </div>
      </div>
    );
  }

  const members = group.members || [];
  const isAdmin = group.admin === user?._id || group.admin?._id === user?._id;

  const tabs = [
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'sessions', label: 'Sessions', icon: Calendar },
    { id: 'members', label: 'Members', icon: Users },
  ];

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Back button */}
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to dashboard
        </Link>

        {/* Group header */}
        <div className="glass rounded-2xl p-6 mb-6 animate-fadeInUp">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                {group.isPrivate ? (
                  <Lock className="w-4 h-4 text-amber-400" />
                ) : (
                  <Globe className="w-4 h-4 text-teal-400" />
                )}
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  {group.isPrivate ? 'Private Group' : 'Public Group'}
                </span>
                {isAdmin && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-[10px] font-bold text-amber-400">
                    <Crown className="w-3 h-3" />
                    ADMIN
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">{group.name}</h1>
              <p className="text-sm text-slate-400 mt-1 max-w-xl">{group.description}</p>

              <div className="flex items-center gap-4 mt-3">
                {group.course && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20">
                    <Tag className="w-3 h-3 text-indigo-400" />
                    <span className="text-xs font-medium text-indigo-300">{group.course}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Users className="w-3.5 h-3.5" />
                  {members.length}/{group.maxMembers || 20} members
                </div>
              </div>
            </div>

            {/* Tags */}
            {group.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {group.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/5 text-slate-400 border border-white/5"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Tab navigation */}
        <div className="flex gap-1 mb-6 p-1 glass rounded-xl w-fit animate-fadeInUp delay-100" style={{ animationFillMode: 'both' }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'gradient-primary text-white shadow-lg shadow-indigo-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="animate-fadeIn">
          {/* Chat Tab */}
          {activeTab === 'chat' && (
            <div className="glass rounded-2xl overflow-hidden h-[600px]">
              <ChatPanel groupId={id} />
            </div>
          )}

          {/* Sessions Tab */}
          {activeTab === 'sessions' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-teal-400" />
                  Study Sessions
                </h2>
                <button
                  onClick={() => setShowSessionForm(!showSessionForm)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white gradient-primary hover:opacity-90 transition-opacity shadow-md shadow-indigo-500/20"
                >
                  <PlusCircle className="w-4 h-4" />
                  New Session
                </button>
              </div>

              {/* Create session form */}
              {showSessionForm && (
                <div className="glass-medium rounded-xl p-6 mb-6 animate-fadeIn">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-white">Schedule a Session</h3>
                    <button onClick={() => setShowSessionForm(false)} className="text-slate-500 hover:text-white transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <form onSubmit={handleCreateSession} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium text-slate-400 mb-1 block">Title *</label>
                        <input
                          type="text"
                          value={sessionForm.title}
                          onChange={(e) => setSessionForm((f) => ({ ...f, title: e.target.value }))}
                          placeholder="Session title"
                          required
                          className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500/50 transition-colors"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-400 mb-1 block">Date *</label>
                        <input
                          type="date"
                          value={sessionForm.date}
                          onChange={(e) => setSessionForm((f) => ({ ...f, date: e.target.value }))}
                          required
                          className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white outline-none focus:border-indigo-500/50 transition-colors"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-400 mb-1 block">Start Time</label>
                        <input
                          type="time"
                          value={sessionForm.startTime}
                          onChange={(e) => setSessionForm((f) => ({ ...f, startTime: e.target.value }))}
                          className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white outline-none focus:border-indigo-500/50 transition-colors"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-400 mb-1 block">End Time</label>
                        <input
                          type="time"
                          value={sessionForm.endTime}
                          onChange={(e) => setSessionForm((f) => ({ ...f, endTime: e.target.value }))}
                          className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white outline-none focus:border-indigo-500/50 transition-colors"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-400 mb-1 block">Description</label>
                      <textarea
                        value={sessionForm.description}
                        onChange={(e) => setSessionForm((f) => ({ ...f, description: e.target.value }))}
                        placeholder="What will be covered?"
                        rows={2}
                        className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500/50 transition-colors resize-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-400 mb-1 block">Location / Link</label>
                      <input
                        type="text"
                        value={sessionForm.location}
                        onChange={(e) => setSessionForm((f) => ({ ...f, location: e.target.value }))}
                        placeholder="Zoom link, room number, etc."
                        className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500/50 transition-colors"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={creatingSession}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white gradient-primary hover:opacity-90 transition-opacity disabled:opacity-50"
                    >
                      {creatingSession ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
                      Create Session
                    </button>
                  </form>
                </div>
              )}

              {/* Session list */}
              {sessions.length === 0 ? (
                <div className="glass rounded-2xl p-10 text-center">
                  <Calendar className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-white mb-1">No sessions yet</h3>
                  <p className="text-sm text-slate-400">Schedule your first study session to get started!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {sessions.map((session, i) => (
                    <div key={session._id || i} className="animate-fadeInUp" style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'both' }}>
                      <SessionCard session={session} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Members Tab */}
          {activeTab === 'members' && (
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                <Users className="w-5 h-5 text-indigo-400" />
                Members ({members.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {members.map((member, i) => {
                  const memberData = typeof member === 'object' ? member : { _id: member, name: 'User' };
                  const isMemberAdmin =
                    memberData._id === (group.admin?._id || group.admin);

                  return (
                    <div
                      key={memberData._id || i}
                      className="glass rounded-xl p-4 flex items-center gap-3 hover-lift transition-all animate-fadeInUp"
                      style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'both' }}
                    >
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                        style={{
                          background: [
                            'linear-gradient(135deg, #6366f1, #8b5cf6)',
                            'linear-gradient(135deg, #14b8a6, #06b6d4)',
                            'linear-gradient(135deg, #ec4899, #f43f5e)',
                            'linear-gradient(135deg, #f59e0b, #d97706)',
                            'linear-gradient(135deg, #22c55e, #16a34a)',
                          ][i % 5],
                        }}
                      >
                        {memberData.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/profile/${memberData._id}`}
                          className="text-sm font-semibold text-white hover:text-indigo-300 transition-colors truncate block"
                        >
                          {memberData.name || 'Unknown User'}
                          {memberData._id === user?._id && (
                            <span className="text-xs text-slate-500 font-normal ml-1">(you)</span>
                          )}
                        </Link>
                        {memberData.email && (
                          <p className="text-xs text-slate-500 truncate">{memberData.email}</p>
                        )}
                      </div>
                      {isMemberAdmin && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-[10px] font-bold text-amber-400 flex-shrink-0">
                          <Crown className="w-3 h-3" />
                          Admin
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
