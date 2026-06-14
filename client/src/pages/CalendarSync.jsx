import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import api from '../services/api';
import {
  Calendar,
  Loader2,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  LogOut,
  CalendarDays,
  Sparkles,
  MapPin,
  Clock,
  ExternalLink,
  Check,
} from 'lucide-react';
import { format } from 'date-fns';

export default function CalendarSync() {
  const location = useLocation();
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [syncingId, setSyncingId] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Check connection status & retrieve upcoming sessions
  const fetchStatusAndSessions = async () => {
    setLoading(true);
    try {
      // 1. Fetch Google Calendar status
      const statusRes = await api.get('/calendar/status');
      setConnected(statusRes.data.connected);

      // 2. Fetch upcoming sessions
      const sessionsRes = await api.get('/sessions/upcoming');
      setSessions(sessionsRes.data.sessions || sessionsRes.data || []);
    } catch (err) {
      console.error('Failed to load calendar sync details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatusAndSessions();

    // Check if redirect query has connected=true
    const query = new URLSearchParams(location.search);
    if (query.get('connected') === 'true') {
      setSuccessMsg('Successfully connected to Google Calendar! 🎉');
      // Clean up URL query
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [location]);

  const handleConnect = async () => {
    try {
      const res = await api.get('/calendar/auth-url');
      if (res.data && res.data.url) {
        window.location.href = res.data.url;
      } else {
        setErrorMsg('Failed to generate Google connection URL.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to connect Google Account.');
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm('Are you sure you want to disconnect Google Calendar?')) return;
    setLoading(true);
    try {
      await api.post('/calendar/disconnect');
      setConnected(false);
      setSuccessMsg('Disconnected from Google Calendar.');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to disconnect account.');
    } finally {
      setLoading(false);
    }
  };

  const handleCloudSync = async (sessionId) => {
    setSyncingId(sessionId);
    setErrorMsg('');
    try {
      const res = await api.post('/calendar/create-event', { sessionId });
      setSuccessMsg('Session successfully synced to your Google Calendar!');
      setTimeout(() => setSuccessMsg(''), 4000);

      // Update local sessions state to mark synced
      setSessions((prev) =>
        prev.map((s) =>
          s._id === sessionId
            ? { ...s, googleCalendarEventId: res.data.googleEventId }
            : s
        )
      );
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Cloud sync failed. Make sure your integration credentials are valid.');
      setTimeout(() => setErrorMsg(''), 6000);
    } finally {
      setSyncingId(null);
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto animate-fadeIn">
        {/* Back Link */}
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <span className="text-sm font-medium text-indigo-400">Integrations</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white">
              Google <span className="gradient-text">Calendar Sync</span>
            </h1>
            <p className="text-slate-400 mt-1">
              Sync your scheduled study sessions with your Google Calendar automatically.
            </p>
          </div>
        </div>

        {/* Alerts */}
        {successMsg && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-400 flex items-center gap-3 animate-fadeIn">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <p>{successMsg}</p>
          </div>
        )}
        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400 flex items-center gap-3 animate-fadeIn">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p>{errorMsg}</p>
          </div>
        )}

        {/* Integration Status Panel */}
        <div className="glass-medium rounded-2xl p-6 sm:p-8 mb-8 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-2xl shadow-lg shadow-indigo-500/10 text-white flex-shrink-0">
                <Calendar className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white mb-1">Google Calendar Sync</h2>
                <p className="text-sm text-slate-400 max-w-lg leading-relaxed">
                  Connect your Google account to enable cloud sync. Scheduled sessions will be written as events directly to your personal calendar.
                </p>
              </div>
            </div>

            <div className="flex-shrink-0">
              {loading ? (
                <div className="flex items-center gap-2 text-slate-400 px-4 py-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="text-xs">Checking status...</span>
                </div>
              ) : connected ? (
                <div className="flex flex-col sm:items-end gap-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <Check className="w-3.5 h-3.5" />
                    Connected
                  </span>
                  <button
                    onClick={handleDisconnect}
                    className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 font-semibold px-3 py-1.5 rounded-lg glass hover:bg-red-500/5 transition-all"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Disconnect Account
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleConnect}
                  className="px-6 py-3 rounded-xl text-sm font-bold text-white gradient-primary hover:opacity-90 shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/35 transition-all flex items-center gap-2"
                >
                  Connect Calendar
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Sessions list for Sync */}
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-6">
            <CalendarDays className="w-5 h-5 text-teal-400" />
            Upcoming Study Sessions
          </h2>

          {loading ? (
            <div className="flex flex-col items-center py-20">
              <Loader2 className="w-8 h-8 text-indigo-400 animate-spin mb-3" />
              <p className="text-sm text-slate-500">Loading your upcoming sessions...</p>
            </div>
          ) : sessions.length === 0 ? (
            <div className="glass rounded-2xl p-10 text-center">
              <Calendar className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-white mb-1">No upcoming sessions</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">
                Once you join study groups and sessions are scheduled, they will appear here for synchronization!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {sessions.map((session) => {
                const isSynced = !!session.googleCalendarEventId;
                const start = new Date(session.startTime);
                const end = new Date(session.endTime);

                return (
                  <div
                    key={session._id}
                    className="glass rounded-xl p-5 hover-lift transition-all border border-white/5 hover:border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                  >
                    <div className="space-y-2 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/10 truncate">
                          {session.groupId?.name || 'Study Group'}
                        </span>
                        {isSynced && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            Synced
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-white truncate">{session.title}</h3>
                      {session.description && (
                        <p className="text-xs text-slate-400 line-clamp-1">{session.description}</p>
                      )}
                      <div className="flex flex-wrap gap-4 text-xs text-slate-400 pt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                          {format(start, 'EEE, MMM d, yyyy')}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-violet-400" />
                          {format(start, 'h:mm a')} - {format(end, 'h:mm a')}
                        </span>
                        {session.location && (
                          <span className="flex items-center gap-1 truncate max-w-[200px]">
                            <MapPin className="w-3.5 h-3.5 text-teal-400" />
                            {session.location}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex-shrink-0 flex items-center gap-2 mt-2 sm:mt-0">
                      {isSynced ? (
                        <span className="px-4 py-2 rounded-xl text-xs font-semibold text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          Synced to Cloud
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            if (!connected) {
                              alert('Please connect Google Calendar first using the button at the top!');
                              return;
                            }
                            handleCloudSync(session._id);
                          }}
                          disabled={syncingId === session._id}
                          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                            connected
                              ? 'gradient-primary text-white hover:opacity-90 shadow-md shadow-indigo-500/10'
                              : 'glass text-slate-500 cursor-not-allowed border border-white/5'
                          }`}
                        >
                          {syncingId === session._id ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              Syncing...
                            </>
                          ) : (
                            <>
                              <RefreshCw className="w-3.5 h-3.5" />
                              Sync to Google
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
