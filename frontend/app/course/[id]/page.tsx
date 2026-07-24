'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useStore } from '../../../store/useStore';
import { useCourseProgress } from '../../../hooks/useCourseProgress';
import { 
  ArrowLeft, 
  PlayCircle, 
  FileText, 
  CheckCircle2, 
  Download, 
  FileCheck,
  AlertCircle,
  Circle,
  Loader2,
  Tv
} from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';
import { getApiUrl } from '../../../lib/api';

interface Lesson {
  id: string;
  title: string;
  duration: string;
  type: 'video' | 'pdf';
  resourceUrl: string;
}

interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  totalLessons: number;
  modules: Module[];
}

export default function CoursePlayerPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { token } = useStore();
  
  const [course, setCourse] = useState<Course | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [loadingCourse, setLoadingCourse] = useState(true);
  
  // Direct online progress tracker hook
  const { 
    completedLessons, 
    percentage: completionPercent, 
    certificateGenerated,
    completeLesson,
    loading: loadingProgress
  } = useCourseProgress(id);

  // Fetch course details on load
  useEffect(() => {
    const fetchCourseDetails = async () => {
      if (!id) return;
      setLoadingCourse(true);
      try {
        const response = await axios.get(getApiUrl(`/api/courses/${id}`));
        setCourse(response.data);
        
        // Default to first lesson in curriculum
        if (response.data.modules?.[0]?.lessons?.[0]) {
          setActiveLesson(response.data.modules[0].lessons[0]);
        }
      } catch (err) {
        console.error('Failed to load course details:', err);
      } finally {
        setLoadingCourse(false);
      }
    };

    fetchCourseDetails();
  }, [id]);

  // Protect route: Redirect to home page if not authenticated
  useEffect(() => {
    if (!token) {
      router.push('/');
    }
  }, [token, router]);

  if (loadingCourse) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="text-center space-y-2">
          <Loader2 className="h-8 w-8 text-emerald-500 animate-spin inline-block" />
          <p className="text-xs text-slate-500 font-medium">Loading course curriculum...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-6">
        <div className="max-w-md w-full text-center glass border border-slate-200 rounded-2xl p-8 space-y-4">
          <AlertCircle className="h-10 w-10 text-amber-500 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">Course Connection Error</h2>
          <p className="text-xs text-slate-500 leading-relaxed font-medium">
            Could not retrieve curriculum materials. Please check your internet connection and try again.
          </p>
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-emerald-600 font-bold hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const isCurrentCompleted = activeLesson ? completedLessons.includes(activeLesson.id) : false;

  const handleCompleteClick = () => {
    if (activeLesson) {
      completeLesson(activeLesson.id, course.totalLessons);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col pb-16">
      
      {/* Course Navigation Header */}
      <header className="glass-header sticky top-0 z-30 h-16 flex items-center justify-between px-6 bg-white shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/" className="p-2 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-800 transition">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="text-left min-w-0">
            <h1 className="text-xs sm:text-sm font-bold text-slate-900 truncate leading-none">{course.title}</h1>
            <p className="text-[10px] text-slate-400 mt-1 font-semibold">
              Completed: {completedLessons.length} of {course.totalLessons} ({completionPercent}%)
            </p>
          </div>
        </div>

        {/* Certificate Display */}
        {certificateGenerated && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 animate-bounce">
            <FileCheck className="h-4 w-4 text-emerald-600" />
            <span>Certificate Unlocked</span>
          </div>
        )}
      </header>

      {/* Curriculum Layout Grid */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-6 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Player (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="aspect-video bg-slate-900 rounded-3xl border border-slate-200 overflow-hidden relative shadow-md">
            
            {activeLesson ? (
              activeLesson.type === 'video' ? (
                <video
                  key={activeLesson.id}
                  className="w-full h-full object-contain"
                  controls
                  src={
                    activeLesson.resourceUrl.startsWith('http')
                      ? activeLesson.resourceUrl
                      : getApiUrl(activeLesson.resourceUrl)
                  }
                  poster={course.thumbnail}
                />
              ) : (
                /* PDF Document Viewer */
                <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-b from-slate-100 to-slate-50 text-center space-y-4">
                  <div className="h-16 w-16 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-sm border border-emerald-100 animate-pulse">
                    <FileText className="h-8 w-8" />
                  </div>
                  <h3 className="font-bold text-slate-800 text-sm">{activeLesson.title}</h3>
                  <p className="text-xs text-slate-500 max-w-md leading-relaxed font-medium">
                    This module contains textbook materials. Click the link below to open the official PDF reading documents.
                  </p>
                  
                  <a
                    href={activeLesson.resourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shadow-md shadow-emerald-500/10 hover:scale-[1.01]"
                  >
                    <Download className="h-4 w-4" /> Open PDF Document
                  </a>
                </div>
              )
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs font-semibold">
                Select a class from the curriculum sidebar to start.
              </div>
            )}
          </div>

          {/* Under player controls card */}
          {activeLesson && (
            <div className="glass p-5 rounded-3xl border border-slate-200/80 flex items-center justify-between bg-white shadow-sm">
              <div className="text-left">
                <h2 className="text-sm font-bold text-slate-900">{activeLesson.title}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-slate-400 capitalize font-bold">{activeLesson.type} Lesson</span>
                  <span className="text-slate-350">•</span>
                  <span className="text-[10px] text-slate-400 font-bold">Length: {activeLesson.duration}</span>
                </div>
              </div>

              <div>
                {isCurrentCompleted ? (
                  <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/25 px-4.5 py-2.5 rounded-xl text-emerald-700 text-xs font-bold shadow-sm">
                    <CheckCircle2 className="h-4.5 w-4.5 text-emerald-650" />
                    <span>Completed</span>
                  </div>
                ) : (
                  <button
                    onClick={handleCompleteClick}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shadow-md shadow-emerald-500/15 hover:scale-[1.01]"
                  >
                    Complete Lesson
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Curriculum (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="glass p-5 rounded-3xl border border-slate-200/80 bg-white shadow-sm flex flex-col h-[525px] overflow-hidden">
            <h3 className="font-bold text-slate-700 uppercase tracking-wider text-xs border-b border-slate-100 pb-3 flex items-center justify-between">
              <span>Curriculum Plan</span>
              <span className="text-[10px] text-emerald-600 font-bold font-mono">
                {completedLessons.length}/{course.totalLessons} Completed
              </span>
            </h3>

            {/* List scrollable container */}
            <div className="flex-1 overflow-y-auto mt-4 space-y-6 pr-1.5 scrollbar-thin text-left">
              {course.modules.map((mod) => (
                <div key={mod.id} className="space-y-2">
                  <h4 className="text-xs font-bold text-emerald-600 leading-tight">{mod.title}</h4>
                  <div className="space-y-1.5">
                    {mod.lessons.map((les) => {
                      const isSelected = activeLesson?.id === les.id;
                      const isCompleted = completedLessons.includes(les.id);
                      
                      return (
                        <button
                          key={les.id}
                          onClick={() => setActiveLesson(les)}
                          className={`w-full text-left p-3.5 rounded-2xl border flex items-center justify-between gap-2.5 transition duration-200 cursor-pointer ${
                            isSelected 
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-slate-900 shadow-sm'
                              : 'bg-slate-50 border-slate-100 hover:bg-slate-100 hover:border-slate-200 text-slate-500'
                          }`}
                        >
                          <div className="flex items-start gap-2.5 min-w-0">
                            {les.type === 'video' ? (
                              <PlayCircle className={`h-4.5 w-4.5 mt-0.5 flex-shrink-0 ${isSelected ? 'text-emerald-500' : 'text-slate-400'}`} />
                            ) : (
                              <FileText className={`h-4.5 w-4.5 mt-0.5 flex-shrink-0 ${isSelected ? 'text-emerald-500' : 'text-slate-400'}`} />
                            )}
                            <div className="min-w-0">
                              <span className={`text-xs block leading-tight font-bold truncate ${isSelected ? 'text-slate-900' : 'text-slate-700'}`}>
                                {les.title}
                              </span>
                              <span className="text-[9px] text-slate-400 font-bold mt-1 block">
                                {les.duration}
                              </span>
                            </div>
                          </div>

                          <div className="flex-shrink-0">
                            {isCompleted ? (
                              <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
                            ) : (
                              <Circle className="h-4.5 w-4.5 text-slate-200" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
