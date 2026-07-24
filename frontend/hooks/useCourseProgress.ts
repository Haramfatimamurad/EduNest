import { useState, useEffect, useCallback } from 'react';
import { useStore } from '../store/useStore';
import axios from 'axios';
import { getApiUrl } from '../lib/api';

interface ProgressState {
  completedLessons: string[];
  percentage: number;
  certificateGenerated: boolean;
  certificateId: string | null;
}

export function useCourseProgress(courseId?: string) {
  const { token } = useStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<ProgressState>({
    completedLessons: [],
    percentage: 0,
    certificateGenerated: false,
    certificateId: null
  });

  const fetchProgress = useCallback(async () => {
    if (!courseId || !token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await axios.get(getApiUrl(`/api/progress/status/${courseId}`), {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setProgress({
        completedLessons: response.data.completedLessons || [],
        percentage: response.data.percentage || 0,
        certificateGenerated: response.data.certificateGenerated || false,
        certificateId: response.data.certificateId || null
      });
      setError(null);
    } catch (err: any) {
      console.error('Failed to fetch progress:', err);
      setError('Failed to load course progress from server.');
    } finally {
      setLoading(false);
    }
  }, [courseId, token]);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  const completeLesson = async (lessonId: string, totalLessons: number) => {
    if (!courseId || !token) return;

    try {
      const response = await axios.post(
        getApiUrl('/api/progress/complete'),
        { courseId, lessonId, totalLessons },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        const { progress: updated } = response.data;
        
        setProgress({
          completedLessons: updated.completedLessons,
          percentage: updated.percentage,
          certificateGenerated: updated.certificateGenerated,
          certificateId: updated.certificateId
        });

        // Trigger confetti celebration on completion
        if (updated.newCertificateGenerated && typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('celebrate-completion', {
            detail: { courseId, certId: updated.certificateId }
          }));
        }
      }
    } catch (err: any) {
      console.error('Failed to update progress:', err);
      alert('Connection Error: Failed to save progress on the server.');
    }
  };

  return {
    completedLessons: progress.completedLessons,
    percentage: progress.percentage,
    certificateGenerated: progress.certificateGenerated,
    certificateId: progress.certificateId,
    loading,
    error,
    completeLesson,
    refetch: fetchProgress
  };
}
export default useCourseProgress;
