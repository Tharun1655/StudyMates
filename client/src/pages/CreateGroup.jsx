import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  PlusCircle,
  BookOpen,
  Tag,
  Users,
  Lock,
  Globe,
  FileText,
  ArrowRight,
  Loader2,
  X,
  Sparkles,
} from 'lucide-react';

const SUBJECT_OPTIONS = [
  'Computer Science',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Engineering',
  'Business',
  'Literature',
  'History',
  'Psychology',
  'Economics',
  'Other',
];

export default function CreateGroup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    description: '',
    subject: '',
    tags: '',
    maxMembers: 20,
    isPrivate: false,
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Group name is required';
    else if (form.name.trim().length < 3) errs.name = 'Name must be at least 3 characters';
    if (!form.description.trim()) errs.description = 'Description is required';
    else if (form.description.trim().length < 10) errs.description = 'Description must be at least 10 characters';
    if (!form.subject) errs.subject = 'Please select a subject';
    if (form.maxMembers < 2 || form.maxMembers > 100) errs.maxMembers = 'Members must be between 2 and 100';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        course: form.subject,
        tags: form.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        maxMembers: parseInt(form.maxMembers),
        isPrivate: form.isPrivate,
      };

      const res = await api.post('/groups', payload);
      const groupId = res.data.group?._id || res.data._id;
      navigate(`/groups/${groupId}`);
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to create group. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-fadeInUp">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-violet-400" />
            <span className="text-sm font-medium text-violet-400">Create</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
            Create a <span className="gradient-text">Study Group</span>
          </h1>
          <p className="text-slate-400">Set up a new group and start collaborating with your mates.</p>
        </div>

        {/* Form card */}
        <div className="glass-medium rounded-2xl p-8 shadow-2xl animate-fadeInUp delay-100" style={{ animationFillMode: 'both' }}>
          {apiError && (
            <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400 flex items-center gap-2 animate-fadeIn">
              <X className="w-4 h-4 flex-shrink-0" />
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Group Name */}
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-2">
                <BookOpen className="w-4 h-4 text-indigo-400" />
                Group Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={handleChange('name')}
                placeholder="e.g., React Mastery Group"
                className={`w-full px-4 py-3 rounded-xl bg-white/5 border text-sm text-white placeholder-slate-500 outline-none transition-all focus:ring-2 focus:ring-indigo-500/30 ${
                  errors.name ? 'border-red-500/50' : 'border-white/10 focus:border-indigo-500/50'
                }`}
              />
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-2">
                <FileText className="w-4 h-4 text-violet-400" />
                Description
              </label>
              <textarea
                value={form.description}
                onChange={handleChange('description')}
                placeholder="Describe what your group will study and who should join..."
                rows={4}
                className={`w-full px-4 py-3 rounded-xl bg-white/5 border text-sm text-white placeholder-slate-500 outline-none transition-all focus:ring-2 focus:ring-indigo-500/30 resize-none ${
                  errors.description ? 'border-red-500/50' : 'border-white/10 focus:border-indigo-500/50'
                }`}
              />
              {errors.description && <p className="text-xs text-red-400 mt-1">{errors.description}</p>}
            </div>

            {/* Subject */}
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-2">
                <Tag className="w-4 h-4 text-teal-400" />
                Subject
              </label>
              <div className="flex flex-wrap gap-2">
                {SUBJECT_OPTIONS.map((subject) => (
                  <button
                    key={subject}
                    type="button"
                    onClick={() => {
                      setForm((prev) => ({ ...prev, subject }));
                      if (errors.subject) setErrors((prev) => ({ ...prev, subject: '' }));
                    }}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-all ${
                      form.subject === subject
                        ? 'gradient-primary text-white shadow-md shadow-indigo-500/20'
                        : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border border-white/5'
                    }`}
                  >
                    {subject}
                  </button>
                ))}
              </div>
              {errors.subject && <p className="text-xs text-red-400 mt-1">{errors.subject}</p>}
            </div>

            {/* Tags */}
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-2">
                <Tag className="w-4 h-4 text-pink-400" />
                Tags
                <span className="text-slate-500 font-normal">(comma separated, optional)</span>
              </label>
              <input
                type="text"
                value={form.tags}
                onChange={handleChange('tags')}
                placeholder="e.g., react, hooks, javascript, frontend"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-slate-500 outline-none transition-all focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/30"
              />
              {/* Tag preview */}
              {form.tags && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {form.tags
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean)
                    .map((tag, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/20"
                      >
                        {tag}
                      </span>
                    ))}
                </div>
              )}
            </div>

            {/* Max Members */}
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-2">
                <Users className="w-4 h-4 text-cyan-400" />
                Max Members
              </label>
              <input
                type="number"
                value={form.maxMembers}
                onChange={handleChange('maxMembers')}
                min={2}
                max={100}
                className={`w-full px-4 py-3 rounded-xl bg-white/5 border text-sm text-white placeholder-slate-500 outline-none transition-all focus:ring-2 focus:ring-indigo-500/30 ${
                  errors.maxMembers ? 'border-red-500/50' : 'border-white/10 focus:border-indigo-500/50'
                }`}
              />
              {errors.maxMembers && <p className="text-xs text-red-400 mt-1">{errors.maxMembers}</p>}
            </div>

            {/* Private toggle */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
              <div className="flex items-center gap-3">
                {form.isPrivate ? (
                  <Lock className="w-5 h-5 text-amber-400" />
                ) : (
                  <Globe className="w-5 h-5 text-teal-400" />
                )}
                <div>
                  <p className="text-sm font-medium text-white">
                    {form.isPrivate ? 'Private Group' : 'Public Group'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {form.isPrivate
                      ? 'Only invited members can join'
                      : 'Anyone can discover and join'}
                  </p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPrivate}
                  onChange={handleChange('isPrivate')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-white/10 peer-focus:ring-2 peer-focus:ring-indigo-500/30 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600 transition-colors" />
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-xl text-sm font-bold text-white gradient-primary shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.01] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <PlusCircle className="w-5 h-5" />
                  Create Study Group
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
