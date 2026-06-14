import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  User,
  Mail,
  BookOpen,
  Tag,
  Save,
  Loader2,
  ArrowLeft,
  Camera,
  Sparkles,
} from 'lucide-react';

export default function EditProfile() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    bio: '',
    courses: '',
    profilePicture: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
        bio: user.bio || '',
        courses: Array.isArray(user.courses) ? user.courses.join(', ') : user.courses || '',
        profilePicture: user.profilePicture || '',
      });
    }
  }, [user]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setSuccess('');
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        bio: form.bio.trim(),
        courses: form.courses
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        profilePicture: form.profilePicture.trim(),
      };

      const res = await api.put('/users/profile', payload);
      const updatedUser = res.data.user || res.data;
      updateUser(updatedUser);
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {/* Header */}
        <div className="mb-8 animate-fadeInUp">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span className="text-sm font-medium text-indigo-400">Profile</span>
          </div>
          <h1 className="text-3xl font-black text-white mb-2">
            Edit <span className="gradient-text">Profile</span>
          </h1>
          <p className="text-slate-400">Update your personal information and preferences.</p>
        </div>

        {/* Profile card */}
        <div className="glass-medium rounded-2xl p-8 shadow-2xl animate-fadeInUp delay-100" style={{ animationFillMode: 'both' }}>
          {/* Avatar preview */}
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="w-24 h-24 rounded-full gradient-primary flex items-center justify-center text-3xl font-black text-white shadow-xl shadow-indigo-500/20">
                {form.profilePicture ? (
                  <img
                    src={form.profilePicture}
                    alt="avatar"
                    className="w-full h-full rounded-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                ) : (
                  user?.name?.charAt(0)?.toUpperCase() || 'U'
                )}
              </div>
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-navy-800 border-2 border-navy-900 flex items-center justify-center">
                <Camera className="w-4 h-4 text-slate-400" />
              </div>
            </div>
          </div>

          {apiError && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400 animate-fadeIn">
              {apiError}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-400 animate-fadeIn">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-1.5">
                <User className="w-4 h-4 text-indigo-400" />
                Full Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={handleChange('name')}
                className={`w-full px-4 py-3 rounded-xl bg-white/5 border text-sm text-white placeholder-slate-500 outline-none transition-all focus:ring-2 focus:ring-indigo-500/30 ${
                  errors.name ? 'border-red-500/50' : 'border-white/10 focus:border-indigo-500/50'
                }`}
              />
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-1.5">
                <Mail className="w-4 h-4 text-violet-400" />
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                className={`w-full px-4 py-3 rounded-xl bg-white/5 border text-sm text-white placeholder-slate-500 outline-none transition-all focus:ring-2 focus:ring-indigo-500/30 ${
                  errors.email ? 'border-red-500/50' : 'border-white/10 focus:border-indigo-500/50'
                }`}
              />
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
            </div>

            {/* Bio */}
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-1.5">
                <BookOpen className="w-4 h-4 text-teal-400" />
                Bio
              </label>
              <textarea
                value={form.bio}
                onChange={handleChange('bio')}
                placeholder="Tell others a bit about yourself..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-slate-500 outline-none transition-all focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/30 resize-none"
              />
            </div>

            {/* Courses */}
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-1.5">
                <Tag className="w-4 h-4 text-pink-400" />
                Courses
                <span className="text-slate-500 font-normal">(comma separated)</span>
              </label>
              <input
                type="text"
                value={form.courses}
                onChange={handleChange('courses')}
                placeholder="e.g., Computer Science, Mathematics"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-slate-500 outline-none transition-all focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/30"
              />
              {form.courses && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {form.courses
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .map((subj, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-pink-500/10 text-pink-300 border border-pink-500/20"
                      >
                        {subj}
                      </span>
                    ))}
                </div>
              )}
            </div>

            {/* Profile Picture URL */}
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-1.5">
                <Camera className="w-4 h-4 text-cyan-400" />
                Profile Picture URL
                <span className="text-slate-500 font-normal">(optional)</span>
              </label>
              <input
                type="url"
                value={form.profilePicture}
                onChange={handleChange('profilePicture')}
                placeholder="https://example.com/avatar.jpg"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-slate-500 outline-none transition-all focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold text-white gradient-primary shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.01] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
