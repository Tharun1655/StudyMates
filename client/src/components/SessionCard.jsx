import { useState } from 'react';
import { Calendar, Clock, MapPin, Video, ExternalLink, Loader2, Check } from 'lucide-react';
import { format, isPast } from 'date-fns';
import api from '../services/api';

export default function SessionCard({ session }) {
  const {
    _id,
    title,
    description,
    startTime,
    endTime,
    location,
    type = 'online',
    googleCalendarEventId,
  } = session;

  const start = new Date(startTime);
  const end = new Date(endTime);
  const isOver = isPast(start);

  const [isSynced, setIsSynced] = useState(!!googleCalendarEventId);
  const [syncing, setSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);

  const handleAddToCalendar = async () => {
    if (isSynced) return;
    setSyncing(true);
    try {
      await api.post('/calendar/create-event', { sessionId: _id });
      setIsSynced(true);
      setSyncSuccess(true);
      setTimeout(() => setSyncSuccess(false), 4000);
    } catch {
      // Fallback to client-side template URL if Google API sync fails/not connected
      const formatGCal = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
      const url = `https://calendar.google.com/calendar/event?action=TEMPLATE&text=${encodeURIComponent(
        title || 'Study Session'
      )}&dates=${formatGCal(start)}/${formatGCal(end)}&details=${encodeURIComponent(
        description || ''
      )}&location=${encodeURIComponent(location || '')}`;

      window.open(url, '_blank');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className={`glass rounded-xl overflow-hidden hover-lift transition-all duration-300 ${isOver ? 'opacity-60' : ''}`}>
      {/* Colored top strip */}
      <div className={`h-1 w-full ${isOver ? 'bg-slate-600' : 'bg-gradient-to-r from-teal-500 to-indigo-500'}`} />

      <div className="p-5">
        {/* Status badge */}
        <div className="flex items-center justify-between mb-3">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider ${
            isOver
              ? 'bg-slate-700/50 text-slate-400'
              : 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
          }`}>
            {isOver ? 'Completed' : 'Upcoming'}
          </span>
          {type === 'online' && (
            <div className="flex items-center gap-1 text-xs text-violet-400">
              <Video className="w-3.5 h-3.5" />
              Online
            </div>
          )}
        </div>

        {/* Title */}
        <h4 className="text-base font-bold text-white mb-2">
          {title || 'Study Session'}
        </h4>

        {/* Description */}
        {description && (
          <p className="text-xs text-slate-400 leading-relaxed mb-4 line-clamp-2">
            {description}
          </p>
        )}

        {/* Date & time info */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <Calendar className="w-4 h-4 text-indigo-400 flex-shrink-0" />
            <span>{format(start, 'EEEE, MMM d, yyyy')}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <Clock className="w-4 h-4 text-violet-400 flex-shrink-0" />
            <span>
              {format(start, 'h:mm a')} – {format(end, 'h:mm a')}
            </span>
          </div>
          {location && (
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <MapPin className="w-4 h-4 text-teal-400 flex-shrink-0" />
              <span className="truncate">{location}</span>
            </div>
          )}
        </div>

        {/* Add to calendar */}
        {!isOver && (
          <button
            onClick={handleAddToCalendar}
            disabled={syncing}
            className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all ${
              isSynced
                ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 cursor-default'
                : 'text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20'
            }`}
          >
            {syncing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Syncing to Cloud...
              </>
            ) : isSynced ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Synced to Google Calendar
              </>
            ) : (
              <>
                <ExternalLink className="w-3.5 h-3.5" />
                Add to Google Calendar
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
