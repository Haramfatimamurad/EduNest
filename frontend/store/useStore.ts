import { create } from 'zustand';

interface AppState {
  // Authentication
  token: string | null;
  user: { id: string; email: string; name: string; role: string; category: string } | null;
  setAuth: (token: string | null, user: AppState['user']) => void;
  logout: () => void;

  // Active Context
  activeCourseId: string | null;
  activeLessonId: string | null;
  setActiveCourseId: (id: string | null) => void;
  setActiveLessonId: (id: string | null) => void;
}

export const useStore = create<AppState>((set, get) => ({
  // Authentication defaults
  token: typeof window !== 'undefined' ? localStorage.getItem('edunest_token') : null,
  user: typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('edunest_user') || 'null') : null,
  
  setAuth: (token, user) => {
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('edunest_token', token);
        localStorage.setItem('edunest_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('edunest_token');
        localStorage.removeItem('edunest_user');
      }
    }
    set({ token, user });
  },
  
  logout: () => {
    get().setAuth(null, null);
    set({ activeCourseId: null, activeLessonId: null });
  },

  // Active context
  activeCourseId: null,
  activeLessonId: null,
  setActiveCourseId: (id) => set({ activeCourseId: id }),
  setActiveLessonId: (id) => set({ activeLessonId: id }),
}));
