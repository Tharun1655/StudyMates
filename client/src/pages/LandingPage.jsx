import { Link } from 'react-router-dom';
import {
  BookOpen,
  Users,
  MessageSquare,
  Calendar,
  Search,
  Zap,
  Shield,
  ArrowRight,
  Star,
  Globe,
  Sparkles,
  GraduationCap,
  CheckCircle,
} from 'lucide-react';

const features = [
  {
    icon: Users,
    title: 'Smart Group Matching',
    description: 'Find study groups that match your subjects, schedule, and learning style. Connect with like-minded learners.',
    gradient: 'from-indigo-500 to-violet-500',
    glow: 'shadow-indigo-500/20',
  },
  {
    icon: MessageSquare,
    title: 'Real-time Chat',
    description: 'Communicate instantly with your study mates. Share ideas, ask questions, and collaborate in real-time.',
    gradient: 'from-violet-500 to-pink-500',
    glow: 'shadow-violet-500/20',
  },
  {
    icon: Calendar,
    title: 'Session Scheduling',
    description: 'Plan study sessions with built-in scheduling. Get reminders and sync with your calendar automatically.',
    gradient: 'from-teal-500 to-cyan-500',
    glow: 'shadow-teal-500/20',
  },
  {
    icon: Search,
    title: 'Discover & Explore',
    description: 'Browse hundreds of study groups by subject, tags, and availability. Your perfect group is just a search away.',
    gradient: 'from-amber-500 to-orange-500',
    glow: 'shadow-amber-500/20',
  },
  {
    icon: Shield,
    title: 'Private & Secure',
    description: 'Create private groups with invite-only access. Your study space, your rules. Full control over privacy.',
    gradient: 'from-emerald-500 to-teal-500',
    glow: 'shadow-emerald-500/20',
  },
  {
    icon: Zap,
    title: 'Instant Notifications',
    description: 'Never miss a session or important update. Get notified about group activity, new messages, and more.',
    gradient: 'from-pink-500 to-rose-500',
    glow: 'shadow-pink-500/20',
  },
];

const stats = [
  { value: '10K+', label: 'Active Students' },
  { value: '2K+', label: 'Study Groups' },
  { value: '50K+', label: 'Sessions Held' },
  { value: '4.9', label: 'Average Rating', icon: Star },
];

const steps = [
  {
    num: '01',
    title: 'Create an Account',
    desc: 'Sign up in seconds and set up your learning profile with your subjects and interests.',
  },
  {
    num: '02',
    title: 'Find Your Group',
    desc: 'Search and discover study groups that match your goals. Or create your own and invite friends.',
  },
  {
    num: '03',
    title: 'Start Learning',
    desc: 'Chat in real-time, schedule sessions, and collaborate with your study mates to achieve more.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-navy-900 overflow-hidden">
      {/* Background decorations */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* Large gradient orbs */}
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px] animate-blob" />
        <div className="absolute top-1/3 -left-40 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px] animate-blob delay-200" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-teal-600/8 rounded-full blur-[100px] animate-blob delay-500" />

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      {/* ============ HERO SECTION ============ */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-indigo-500/20 mb-8 animate-fadeInDown">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span className="text-sm font-medium text-indigo-300">The Future of Collaborative Learning</span>
            </div>

            {/* Main heading */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-[1.1] mb-6 animate-fadeInUp">
              <span className="text-white">Study Smarter,</span>
              <br />
              <span className="gradient-text">Together.</span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-fadeInUp delay-200" style={{ animationFillMode: 'both' }}>
              Connect with fellow learners, join study groups, chat in real-time, and schedule sessions — all in one beautiful platform.
            </p>

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fadeInUp delay-300" style={{ animationFillMode: 'both' }}>
              <Link
                to="/signup"
                className="group relative px-8 py-4 rounded-xl text-base font-bold text-white gradient-primary shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-300 hover:scale-[1.02] flex items-center gap-2"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/groups"
                className="px-8 py-4 rounded-xl text-base font-semibold text-slate-300 glass hover:bg-white/10 transition-all duration-300 flex items-center gap-2"
              >
                <Globe className="w-5 h-5" />
                Explore Groups
              </Link>
            </div>

            {/* Social proof */}
            <div className="mt-12 flex items-center justify-center gap-4 animate-fadeIn delay-500" style={{ animationFillMode: 'both' }}>
              <div className="flex -space-x-3">
                {[
                  'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  'linear-gradient(135deg, #14b8a6, #06b6d4)',
                  'linear-gradient(135deg, #ec4899, #f43f5e)',
                  'linear-gradient(135deg, #f59e0b, #d97706)',
                  'linear-gradient(135deg, #22c55e, #16a34a)',
                ].map((bg, i) => (
                  <div
                    key={i}
                    className="w-10 h-10 rounded-full border-2 border-navy-900 flex items-center justify-center text-sm font-bold text-white"
                    style={{ background: bg }}
                  >
                    {String.fromCharCode(65 + i)}
                  </div>
                ))}
              </div>
              <div className="text-left">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">Loved by 10,000+ students</p>
              </div>
            </div>
          </div>

          {/* Hero floating cards */}
          <div className="relative mt-20 max-w-5xl mx-auto">
            {/* Main preview card */}
            <div className="glass-medium rounded-2xl p-8 animate-fadeInUp delay-300" style={{ animationFillMode: 'both' }}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Group card preview */}
                <div className="glass rounded-xl p-5 hover-lift">
                  <div className="h-1 w-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full mb-4" />
                  <h4 className="font-bold text-white mb-1">React Mastery</h4>
                  <p className="text-xs text-slate-400 mb-3">Advanced React patterns & hooks</p>
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {[0, 1, 2].map((i) => (
                        <div
                          key={i}
                          className="w-6 h-6 rounded-full border-2 border-navy-800"
                          style={{
                            background: ['linear-gradient(135deg, #6366f1, #8b5cf6)', 'linear-gradient(135deg, #14b8a6, #06b6d4)', 'linear-gradient(135deg, #ec4899, #f43f5e)'][i],
                          }}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-slate-500">12 members</span>
                  </div>
                </div>

                {/* Chat preview */}
                <div className="glass rounded-xl p-5 hover-lift">
                  <div className="h-1 w-full bg-gradient-to-r from-teal-500 to-cyan-500 rounded-full mb-4" />
                  <div className="space-y-3">
                    <div className="flex items-start gap-2">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 flex-shrink-0" />
                      <div className="px-3 py-2 rounded-lg bg-white/5 text-xs text-slate-300">
                        Anyone up for a session tonight?
                      </div>
                    </div>
                    <div className="flex items-start gap-2 justify-end">
                      <div className="px-3 py-2 rounded-lg gradient-primary text-xs text-white">
                        Count me in! 🙌
                      </div>
                      <div className="w-6 h-6 rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 flex-shrink-0" />
                    </div>
                    <div className="flex items-center gap-1 px-2">
                      <span className="typing-dot w-1 h-1 rounded-full bg-slate-500" />
                      <span className="typing-dot w-1 h-1 rounded-full bg-slate-500" />
                      <span className="typing-dot w-1 h-1 rounded-full bg-slate-500" />
                    </div>
                  </div>
                </div>

                {/* Session preview */}
                <div className="glass rounded-xl p-5 hover-lift">
                  <div className="h-1 w-full bg-gradient-to-r from-pink-500 to-rose-500 rounded-full mb-4" />
                  <h4 className="font-bold text-white text-sm mb-2">Upcoming Session</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Calendar className="w-3.5 h-3.5 text-pink-400" />
                      Tomorrow, 7:00 PM
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Users className="w-3.5 h-3.5 text-teal-400" />
                      5 members confirmed
                    </div>
                  </div>
                  <button className="mt-3 w-full py-2 rounded-lg bg-pink-500/10 text-pink-400 text-xs font-semibold border border-pink-500/20">
                    Join Session
                  </button>
                </div>
              </div>
            </div>

            {/* Floating decorative elements */}
            <div className="absolute -top-8 -left-8 w-20 h-20 rounded-2xl gradient-primary opacity-20 animate-float blur-sm" />
            <div className="absolute -bottom-6 -right-6 w-16 h-16 rounded-full bg-teal-500 opacity-15 animate-float-delayed blur-sm" />
          </div>
        </div>
      </section>

      {/* ============ STATS SECTION ============ */}
      <section className="relative py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat, i) => (
              <div
                key={i}
                className="glass rounded-2xl p-6 text-center hover-lift animate-fadeInUp"
                style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'both' }}
              >
                <div className="text-3xl sm:text-4xl font-black gradient-text mb-1 flex items-center justify-center gap-1">
                  {stat.value}
                  {stat.icon && <Star className="w-6 h-6 fill-amber-400 text-amber-400" />}
                </div>
                <p className="text-sm text-slate-400 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FEATURES SECTION ============ */}
      <section className="relative py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          {/* Section header */}
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-4">
              <Zap className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">Features</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
              Everything You Need to
              <br />
              <span className="gradient-text">Study Better</span>
            </h2>
            <p className="text-slate-400 leading-relaxed">
              Powerful tools designed to make group studying more effective, organized, and enjoyable.
            </p>
          </div>

          {/* Feature cards grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <div
                key={i}
                className="group glass rounded-2xl p-7 hover-lift hover-glow transition-all duration-300 animate-fadeInUp"
                style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'both' }}
              >
                {/* Icon */}
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${feature.gradient} flex items-center justify-center mb-5 shadow-lg ${feature.glow} group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>

                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-indigo-300 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ HOW IT WORKS ============ */}
      <section className="relative py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 mb-4">
              <GraduationCap className="w-3.5 h-3.5 text-teal-400" />
              <span className="text-xs font-semibold text-teal-300 uppercase tracking-wider">How It Works</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
              Get Started in
              <span className="gradient-text"> 3 Easy Steps</span>
            </h2>
            <p className="text-slate-400 leading-relaxed">
              From signup to your first study session in under 5 minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <div
                key={i}
                className="relative glass rounded-2xl p-8 text-center hover-lift animate-fadeInUp"
                style={{ animationDelay: `${i * 150}ms`, animationFillMode: 'both' }}
              >
                {/* Step number */}
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl gradient-primary text-xl font-black text-white mb-5 shadow-lg shadow-indigo-500/20">
                  {step.num}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{step.desc}</p>

                {/* Connector line (for desktop) */}
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-[2px] bg-gradient-to-r from-indigo-500/40 to-transparent" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ TESTIMONIALS ============ */}
      <section className="relative py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
              Loved by <span className="gradient-text-warm">Students</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Sarah K.',
                role: 'Computer Science',
                quote: 'StudyMates completely changed how I prepare for exams. Finding study partners has never been this easy!',
                gradient: 'from-indigo-500 to-violet-500',
              },
              {
                name: 'James L.',
                role: 'Mathematics',
                quote: 'The real-time chat and session scheduling features are a game-changer. Our study group went from chaos to organized in a day.',
                gradient: 'from-teal-500 to-cyan-500',
              },
              {
                name: 'Priya M.',
                role: 'Engineering',
                quote: "I've tried many study apps but nothing comes close to StudyMates. The group discovery feature is incredibly smart!",
                gradient: 'from-pink-500 to-rose-500',
              },
            ].map((testimonial, i) => (
              <div
                key={i}
                className="glass rounded-2xl p-7 hover-lift animate-fadeInUp"
                style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'both' }}
              >
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed mb-5 italic">
                  "{testimonial.quote}"
                </p>
                <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                  <div className={`w-10 h-10 rounded-full bg-gradient-to-r ${testimonial.gradient} flex items-center justify-center text-sm font-bold text-white`}>
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{testimonial.name}</p>
                    <p className="text-xs text-slate-500">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CTA SECTION ============ */}
      <section className="relative py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="relative glass-medium rounded-3xl p-10 sm:p-16 text-center overflow-hidden">
            {/* Background glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/10 via-violet-600/10 to-teal-600/10" />
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-violet-500/20 rounded-full blur-3xl" />

            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
                Ready to Study <span className="gradient-text">Smarter?</span>
              </h2>
              <p className="text-slate-400 max-w-xl mx-auto mb-8 leading-relaxed">
                Join thousands of students who are already using StudyMates to achieve their academic goals. It's free to get started.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  to="/signup"
                  className="group px-8 py-4 rounded-xl text-base font-bold text-white gradient-primary shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-300 hover:scale-[1.02] flex items-center gap-2"
                >
                  Start Learning Now
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
              <div className="flex items-center justify-center gap-6 mt-8 text-sm text-slate-500">
                <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-emerald-400" /> Free forever</span>
                <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-emerald-400" /> No credit card</span>
                <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-emerald-400" /> Setup in 2 min</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="relative py-12 px-4 sm:px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold gradient-text">StudyMates</span>
            </div>
            <p className="text-sm text-slate-500">
              © {new Date().getFullYear()} StudyMates. Built for learners, by learners.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
