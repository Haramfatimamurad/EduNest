'use client';

import { BookOpen, PlayCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface CourseCardProps {
  course: {
    id: string;
    title: string;
    description: string;
    thumbnail: string;
    category: string;
    totalLessons: number;
    modules: any[];
  };
}

export function CourseCard({ course }: CourseCardProps) {
  // Map category code to human-readable localized label and styling
  const getCategoryMeta = (cat: string) => {
    switch (cat) {
      case 'mdcat':
        return { label: 'MDCAT Prep', style: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
      case 'fsc':
        return { label: 'FSc Board', style: 'bg-blue-100 text-blue-800 border-blue-200' };
      case 'css':
        return { label: 'CSS Exam', style: 'bg-amber-100 text-amber-800 border-amber-200' };
      case 'tech':
        return { label: 'Tech & Freelance', style: 'bg-indigo-100 text-indigo-800 border-indigo-200' };
      default:
        return { label: 'E-Learning', style: 'bg-gray-100 text-gray-800 border-gray-200' };
    }
  };

  const catMeta = getCategoryMeta(course.category);

  return (
    <div className="glass rounded-2xl overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-200/65 flex flex-col h-full bg-white hover:border-emerald-500/30 group">
      {/* Thumbnail */}
      <div className="relative h-44 bg-gray-150 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img 
          src={course.thumbnail} 
          alt={course.title}
          className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition duration-500"
        />
        {/* Floating Category Badge */}
        <span className={`absolute top-3 left-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border shadow-sm ${catMeta.style}`}>
          {catMeta.label}
        </span>
      </div>

      {/* Details */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold text-gray-900 line-clamp-1 group-hover:text-emerald-500 transition">
            {course.title}
          </h3>
          <p className="text-gray-500 text-xs mt-2 line-clamp-2 leading-relaxed font-medium">
            {course.description}
          </p>
        </div>

        <div>
          {/* Content Info */}
          <div className="flex items-center gap-3 mt-4 text-[11px] text-gray-400 font-semibold">
            <span className="flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5 text-emerald-500/80" />
              {course.modules.length} Modules
            </span>
            <span className="flex items-center gap-1">
              <PlayCircle className="h-3.5 w-3.5 text-emerald-500/80" />
              {course.totalLessons} Lessons
            </span>
          </div>

          {/* Action Button */}
          <div className="mt-5 pt-4 border-t border-gray-100">
            <Link 
              href={`/course/${course.id}`}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition-all shadow-sm hover:shadow-md hover:shadow-emerald-500/10 group-hover:scale-[1.01]"
            >
              Start Study Plan
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
export default CourseCard;
