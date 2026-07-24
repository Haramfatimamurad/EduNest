'use client';

import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { CourseCard } from '../components/CourseCard';
import { AuthDrawer } from '../components/AuthDrawer';
import { 
  GraduationCap, 
  User, 
  LogOut, 
  Sparkles,
  Search,
  Star,
  Users,
  Award,
  Video,
  Play,
  ArrowRight,
  TrendingUp,
  BookOpen,
  Loader2,
  AlertCircle
} from 'lucide-react';
import axios from 'axios';
import { getApiUrl } from '../lib/api';

export default function Home() {
  const { token, user, logout } = useStore();
  const [courses, setCourses] = useState<any[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch courses from backend
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const response = await axios.get(getApiUrl('/api/courses'));
        setCourses(response.data);
        setFilteredCourses(response.data);
      } catch (err) {
        console.error('Failed to load courses:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  // Filter courses on category or search change
  useEffect(() => {
    let result = courses;
    if (activeCategory !== 'all') {
      result = result.filter(c => c.category === activeCategory);
    }
    if (searchQuery.trim() !== '') {
      result = result.filter(c => 
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    setFilteredCourses(result);
  }, [activeCategory, searchQuery, courses]);

  // Handle student personalized defaults on login
  useEffect(() => {
    if (user?.category) {
      setActiveCategory(user.category);
    } else {
      setActiveCategory('all');
    }
  }, [user]);

  // Helper to extract initials for dynamic student profile avatar
  const getInitials = (name: string) => {
    if (!name) return 'S';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 antialiased selection:bg-emerald-500/20 selection:text-emerald-800">
      
      {/* Navigation Header (Learnora/Unacademy glass style) */}
      <header className="glass-header sticky top-0 z-40 w-full">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 flex text-white font-bold text-lg shadow-md shadow-emerald-500/20">
              E
            </div>
            <div>
              <span className="font-bold text-slate-900 text-sm tracking-wide block leading-none">EduNest</span>
              <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider mt-0.5 block">E-Learning Pakistan</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-600">
            <a href="#courses" className="hover:text-emerald-500 transition">Syllabus & Courses</a>
            <a href="#features" className="hover:text-emerald-500 transition">Core Benefits</a>
          </nav>

          <div className="flex items-center gap-4">
            {token && user ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-sm border border-emerald-500/30">
                    {getInitials(user?.name || '')}
                  </div>
                  <div className="text-left leading-none hidden sm:block">
                    <span className="text-xs font-bold text-slate-900 block">{user?.name}</span>
                    <span className="text-[9px] text-emerald-600 font-semibold uppercase tracking-wider mt-0.5 block">Target: {user?.category?.toUpperCase()}</span>
                  </div>
                </div>
                <button 
                  onClick={logout} 
                  className="p-2 rounded-xl border border-slate-200 hover:border-red-200 hover:bg-red-50 text-slate-500 hover:text-red-500 transition"
                  title="Log Out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setIsAuthOpen(true)}
                className="px-4.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-md shadow-emerald-500/10 hover:scale-[1.01]"
              >
                Access Portal
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section (Learnora Premium Split Landing View) */}
      {!token ? (
        <section className="max-w-7xl mx-auto px-6 pt-12 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero text */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[10px] font-bold text-emerald-700 uppercase tracking-wider animate-bounce">
              <Sparkles className="h-3.5 w-3.5" />
              Pakistan's Premier Preparation Platform
            </div>
            
            <h1 className="text-3.5xl sm:text-5xl font-black text-slate-900 leading-[1.1] tracking-tight">
              Crack MDCAT, CSS, & FSc Prep with <span className="text-emerald-500 underline decoration-wavy decoration-emerald-200 decoration-3">Pakistan's Top Mentors</span>
            </h1>
            
            <p className="text-sm sm:text-base text-slate-600 font-medium max-w-2xl leading-relaxed">
              Experience structured online video syllabus plans, downloadable test outlines, and personal educator boards built to secure your scores in national entry tests and boards.
            </p>

            {/* CTA Elements */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-3">
              <button 
                onClick={() => setIsAuthOpen(true)}
                className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs transition shadow-lg shadow-emerald-500/20 hover:scale-[1.01] flex items-center justify-center gap-2"
              >
                Enroll in a Prep Plan
                <ArrowRight className="h-4 w-4" />
              </button>
              <a 
                href="#courses"
                className="px-6 py-3.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 font-bold rounded-2xl text-xs transition text-center hover:bg-slate-50 flex items-center justify-center gap-1.5"
              >
                Explore Courses
              </a>
            </div>

            {/* Direct database persistence badge */}
            <div className="flex items-center gap-2 pt-6 border-t border-slate-200/80 text-[11px] text-slate-500 font-semibold uppercase tracking-wider">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              EduNest Database Storage Online
            </div>
          </div>

          {/* Right Column: Premium Mock Dashboard Presentation Card */}
          <div className="lg:col-span-5 relative hidden lg:block">
            {/* Glowing blur vector */}
            <div className="absolute inset-0 bg-emerald-500/10 blur-[100px] rounded-full transform scale-75 animate-pulse" />
            
            {/* Mock Dashboard Illustration */}
            <div className="relative glass border border-slate-200/80 rounded-3xl p-6 bg-white shadow-xl animate-float">
              {/* Header card info */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Live Syllabus Dashboard</span>
                </div>
                <div className="flex gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                </div>
              </div>

              {/* Stats widget rows */}
              <div className="py-5 space-y-4">
                <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-sm">
                      M
                    </div>
                    <div className="leading-tight text-left">
                      <span className="text-xs font-bold text-slate-900 block">MDCAT Mock biology exam</span>
                      <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">Quiz #1 • Cellular Genetics</span>
                    </div>
                  </div>
                  <span className="text-xs font-black text-emerald-600 bg-emerald-500/10 px-2.5 py-1 rounded-lg">94%</span>
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-sm">
                      C
                    </div>
                    <div className="leading-tight text-left">
                      <span className="text-xs font-bold text-slate-900 block">CSS Essay Structure class</span>
                      <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">Mentor: Barrister Zafar Ali</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-orange-600 bg-orange-500/10 px-2 py-0.5 rounded-lg flex items-center gap-1 animate-pulse">
                    <Video className="h-3 w-3" /> Live
                  </span>
                </div>
              </div>

              {/* Graph visual */}
              <div className="pt-3 border-t border-slate-100 space-y-2 text-left">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Weekly Syllabus Progress</span>
                <div className="h-16 flex items-end gap-3.5 justify-between px-2 pt-2">
                  {[35, 60, 45, 80, 50, 95, 75].map((h, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div className="w-full bg-slate-100 hover:bg-emerald-500/20 transition rounded-t-md relative group cursor-pointer" style={{ height: `${h * 0.5}px` }}>
                        {i === 5 && <div className="absolute inset-0 bg-emerald-500 rounded-t-md" />}
                      </div>
                      <span className="text-[8px] text-slate-400 font-semibold uppercase">{['m', 't', 'w', 't', 'f', 's', 's'][i]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* Personalized Student Welcome Banner if Logged In */
        <section className="max-w-7xl mx-auto px-6 pt-10">
          <div className="glass border border-slate-200/80 rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-emerald-500/10 to-teal-500/5 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
            <div className="space-y-1.5 text-left">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-none">
                Assalam-o-Alaikum, {user?.name}!
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Welcome back to your personalized study portal. Learn MDCAT, FSc, or CSS with Pakistan's leading mentors.
              </p>
            </div>
            <div className="flex-shrink-0 flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-700 text-xs font-bold shadow-sm shadow-emerald-500/5">
                <Award className="h-4 w-4 animate-spin-slow" />
                Target Exam: {user?.category?.toUpperCase()} Prep
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Courses Catalog Section */}
      <section id="courses" className="max-w-7xl mx-auto px-6 py-12 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="text-left space-y-1">
            <h3 className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Course Catalog</h3>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">Choose your targeted study stream</h2>
          </div>

          {/* Search bar inside navigation */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search MDCAT, CSS, Physics..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:border-emerald-500 focus:bg-white text-xs font-medium"
            />
          </div>
        </div>

        {/* Category Tab Filter buttons (Unacademy-style) */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {[
            { id: 'all', label: 'All Categories' },
            { id: 'mdcat', label: 'MDCAT Prep' },
            { id: 'fsc', label: 'FSc Board Prep' },
            { id: 'css', label: 'CSS Competitive Exam' },
            { id: 'tech', label: 'Tech & Freelance' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveCategory(tab.id)}
              className={`px-4.5 py-2.5 rounded-full text-xs font-bold tracking-wide border whitespace-nowrap transition cursor-pointer ${
                activeCategory === tab.id
                  ? 'bg-emerald-600 border-emerald-500 text-white shadow-md shadow-emerald-500/10'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Catalog Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="h-8 w-8 text-emerald-500 animate-spin" />
            <p className="text-xs text-slate-400">Loading curriculum details...</p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center border border-slate-200/80 max-w-lg mx-auto space-y-3">
            <AlertCircle className="h-8 w-8 text-amber-500 mx-auto" />
            <h4 className="font-bold text-slate-800 text-sm">No Courses Found</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              No matching exams found for your active filter. Check the keyword or select "All Categories".
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>

      {/* Section removed to prevent mock static data presentation */}

      {/* Core Benefits */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-20 text-left space-y-12">
        <div className="text-center space-y-1 max-w-xl mx-auto">
          <h3 className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Features Designed for Success</h3>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">Why thousands of MDCAT, CSS & FSc students choose EduNest</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: <Star className="h-6 w-6 text-emerald-600" />, title: 'High-Scoring Syllabus Plan', desc: 'Each prep course matches the exact UHS, FBISE, and FPSC exam criteria, ensuring zero wastage of your study hours.' },
            { icon: <Video className="h-6 w-6 text-emerald-600" />, title: 'Video-Stream Lectures', desc: 'Watch on-demand high-quality video modules on any device. Fully compatible with mobile and desktop players.' },
            { icon: <Award className="h-6 w-6 text-emerald-600" />, title: 'Verifiable Completion Certificates', desc: 'Complete 100% of your course syllabus and automatically unlock a downloadable PDF certificate for your portfolio.' }
          ].map((item, idx) => (
            <div key={idx} className="p-6 bg-white border border-slate-100 rounded-3xl space-y-4 hover:shadow-md transition">
              <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                {item.icon}
              </div>
              <h4 className="text-xs font-bold text-slate-900">{item.title}</h4>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Slide-over Registration & Login Panel */}
      <AuthDrawer isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </div>
  );
}
