import { Link } from 'react-router-dom';
import { Users, Tag, ArrowRight, Lock, Globe } from 'lucide-react';

export default function GroupCard({ group, onJoin, isMember = false }) {
  const {
    _id,
    name,
    description,
    course,
    tags = [],
    members = [],
    maxMembers = 20,
    isPrivate = false,
  } = group;

  const memberCount = Array.isArray(members) ? members.length : members;
  const spotsLeft = maxMembers - memberCount;
  const isFull = spotsLeft <= 0;

  return (
    <div className="group glass rounded-2xl overflow-hidden hover-lift hover-glow transition-all duration-300">
      {/* Top gradient accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-teal-500" />

      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {isPrivate ? (
                <Lock className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
              ) : (
                <Globe className="w-3.5 h-3.5 text-teal-400 flex-shrink-0" />
              )}
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                {isPrivate ? 'Private' : 'Public'}
              </span>
            </div>
            <h3 className="text-lg font-bold text-white truncate group-hover:text-indigo-300 transition-colors">
              {name}
            </h3>
          </div>
        </div>

        {/* Course badge */}
        {course && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-3">
            <Tag className="w-3 h-3 text-indigo-400" />
            <span className="text-xs font-medium text-indigo-300">{course}</span>
          </div>
        )}

        {/* Description */}
        <p className="text-sm text-slate-400 leading-relaxed mb-4 line-clamp-2">
          {description || 'A collaborative study group for focused learning.'}
        </p>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {tags.slice(0, 4).map((tag, i) => (
              <span
                key={i}
                className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/5 text-slate-400 border border-white/5"
              >
                {tag}
              </span>
            ))}
            {tags.length > 4 && (
              <span className="px-2 py-0.5 rounded-md text-[11px] font-medium text-slate-500">
                +{tags.length - 4} more
              </span>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-white/5">
          {/* Member count */}
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {[...Array(Math.min(3, memberCount))].map((_, i) => (
                <div
                  key={i}
                  className="w-7 h-7 rounded-full border-2 border-navy-800 flex items-center justify-center text-[10px] font-bold text-white"
                  style={{
                    background: ['linear-gradient(135deg, #6366f1, #8b5cf6)', 'linear-gradient(135deg, #14b8a6, #06b6d4)', 'linear-gradient(135deg, #ec4899, #f43f5e)'][i],
                  }}
                >
                  {String.fromCharCode(65 + i)}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-1 text-slate-400">
              <Users className="w-3.5 h-3.5" />
              <span className="text-xs font-medium">
                {memberCount}/{maxMembers}
              </span>
            </div>
          </div>

          {/* Action button */}
          {isMember ? (
            <Link
              to={`/groups/${_id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white gradient-primary hover:opacity-90 transition-opacity shadow-md shadow-indigo-500/20"
            >
              Open
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <button
              onClick={() => onJoin?.(_id)}
              disabled={isFull}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all shadow-md ${
                isFull
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                  : 'text-white gradient-accent hover:opacity-90 shadow-teal-500/20'
              }`}
            >
              {isFull ? 'Full' : 'Join'}
              {!isFull && <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
