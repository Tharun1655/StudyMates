import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import GroupCard from '../components/GroupCard';
import { useDebounce } from '../hooks/useDebounce';
import {
  Search,
  Filter,
  X,
  Loader2,
  Compass,
  SlidersHorizontal,
  Tag,
  Users,
} from 'lucide-react';

const SUBJECTS = [
  'All Subjects',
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

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'members', label: 'Most Members' },
  { value: 'name', label: 'Alphabetical' },
];

export default function GroupDiscovery() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All Subjects');
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [joiningId, setJoiningId] = useState(null);

  const debouncedSearch = useDebounce(searchQuery, 300);

  const fetchGroups = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (debouncedSearch) params.search = debouncedSearch;
      if (selectedSubject !== 'All Subjects') params.course = selectedSubject;
      if (sortBy) params.sort = sortBy;

      const res = await api.get('/groups', { params });
      setGroups(res.data.groups || res.data || []);
    } catch {
      setGroups([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, selectedSubject, sortBy]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  const handleJoin = async (groupId) => {
    setJoiningId(groupId);
    try {
      await api.post(`/groups/${groupId}/join`);
      navigate(`/groups/${groupId}`);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to join group');
    } finally {
      setJoiningId(null);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedSubject('All Subjects');
    setSortBy('newest');
  };

  const hasActiveFilters = searchQuery || selectedSubject !== 'All Subjects' || sortBy !== 'newest';

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-fadeInUp">
          <div className="flex items-center gap-2 mb-2">
            <Compass className="w-5 h-5 text-teal-400" />
            <span className="text-sm font-medium text-teal-400">Discover</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
            Find Your <span className="gradient-text">Study Group</span>
          </h1>
          <p className="text-slate-400">Search and join groups that match your learning goals.</p>
        </div>

        {/* Search and filter bar */}
        <div className="mb-8 space-y-4 animate-fadeInUp delay-100" style={{ animationFillMode: 'both' }}>
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search input */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search groups by name, subject, or tags..."
                className="w-full pl-12 pr-10 py-3.5 rounded-xl glass border border-white/10 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-white/10 text-slate-500 hover:text-white transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Filter toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-medium transition-all ${
                showFilters
                  ? 'gradient-primary text-white shadow-lg shadow-indigo-500/20'
                  : 'glass text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-teal-400" />
              )}
            </button>
          </div>

          {/* Filter panel */}
          {showFilters && (
            <div className="glass rounded-xl p-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row gap-6">
                {/* Subject filter */}
                <div className="flex-1">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-3">
                    <Tag className="w-4 h-4 text-indigo-400" />
                    Subject
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {SUBJECTS.map((subject) => (
                      <button
                        key={subject}
                        onClick={() => setSelectedSubject(subject)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          selectedSubject === subject
                            ? 'gradient-primary text-white shadow-md shadow-indigo-500/20'
                            : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border border-white/5'
                        }`}
                      >
                        {subject}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sort */}
                <div className="sm:w-48">
                  <label className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-3">
                    <Filter className="w-4 h-4 text-teal-400" />
                    Sort By
                  </label>
                  <div className="space-y-1.5">
                    {SORT_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setSortBy(option.value)}
                        className={`w-full px-3 py-2 rounded-lg text-xs font-medium text-left transition-all ${
                          sortBy === option.value
                            ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20'
                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Clear filters */}
              {hasActiveFilters && (
                <div className="mt-4 pt-4 border-t border-white/5">
                  <button
                    onClick={clearFilters}
                    className="text-xs font-medium text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-4 animate-fadeIn">
              <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
              <p className="text-sm text-slate-400">Searching groups...</p>
            </div>
          </div>
        ) : groups.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center animate-fadeIn">
            <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-slate-600" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">No groups found</h3>
            <p className="text-sm text-slate-400 mb-4">
              {hasActiveFilters
                ? 'Try adjusting your filters or search query.'
                : 'Be the first to create a study group!'}
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 transition-all"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <p className="text-sm text-slate-500 mb-4">
              {groups.length} group{groups.length !== 1 ? 's' : ''} found
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {groups.map((group, i) => (
                <div
                  key={group._id || i}
                  className="animate-fadeInUp"
                  style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'both' }}
                >
                  <GroupCard group={group} onJoin={handleJoin} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
