import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  User,
  Mail,
  BookOpen,
  Tag,
  Users,
  Calendar,
  ArrowLeft,
  Edit,
  Loader2,
} from 'lucide-react';
import { format } from 'date-fns';

export default function ViewProfile() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const isOwnProfile = currentUser?._id === id;

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      const res = await api.get(`/users/profile/${id}`);
      setProfile(res.data.user || res.data);
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 animate-fadeIn">
          <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
          <p className="text-slate-400 text-sm">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="glass rounded-2xl p-10 text-center max-w-md animate-fadeIn">
          <User className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-white mb-2">Profile not found</h2>
          <p className="text-sm text-slate-400 mb-4">This user may not exist or their profile is private.</p>
          <Link to="/dashboard" className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors">
            ← Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  const courses = Array.isArray(profile.courses) ? profile.courses : [];

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Back */}
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        {/* Profile card */}
        <div className="glass-medium rounded-2xl overflow-hidden shadow-2xl animate-fadeInUp">
          {/* Cover gradient */}
          <div className="h-32 bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-600 relative">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE4YzAtOS45NC04LjA2LTE4LTE4LTE4cy0xOCA4LjA2LTE4IDE4YzAgOS45NCA4LjA2IDE4IDE4IDE4czE4LTguMDYgMTgtMTgiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-50" />
          </div>

          <div className="px-8 pb-8">
            {/* Avatar */}
            <div className="flex items-end justify-between -mt-14 mb-6">
              <div className="w-28 h-28 rounded-2xl gradient-primary flex items-center justify-center text-4xl font-black text-white shadow-xl shadow-indigo-500/30 border-4 border-navy-800">
                {profile.profilePicture ? (
                  <img
                    src={profile.profilePicture}
                    alt={profile.name}
                    className="w-full h-full rounded-xl object-cover"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                ) : (
                  profile.name?.charAt(0)?.toUpperCase() || 'U'
                )}
              </div>
              {isOwnProfile && (
                <Link
                  to="/profile/edit"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 transition-all"
                >
                  <Edit className="w-3.5 h-3.5" />
                  Edit Profile
                </Link>
              )}
            </div>

            {/* Name & email */}
            <h1 className="text-2xl font-black text-white mb-1">{profile.name}</h1>
            <div className="flex items-center gap-2 text-sm text-slate-400 mb-4">
              <Mail className="w-4 h-4" />
              {profile.email}
            </div>

            {/* Bio */}
            {profile.bio && (
              <div className="glass rounded-xl p-5 mb-6">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                  <BookOpen className="w-3.5 h-3.5" />
                  About
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{profile.bio}</p>
              </div>
            )}

            {/* Courses */}
            {courses.length > 0 && (
              <div className="glass rounded-xl p-5 mb-6">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">
                  <Tag className="w-3.5 h-3.5" />
                  Courses
                </div>
                <div className="flex flex-wrap gap-2">
                  {courses.map((course, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/20"
                    >
                      {course}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Member since */}
            {profile.createdAt && (
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Calendar className="w-4 h-4" />
                Member since {format(new Date(profile.createdAt), 'MMMM yyyy')}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
