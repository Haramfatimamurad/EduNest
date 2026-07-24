'use client';

import { ReactNode, useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useStore } from '../store/useStore';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        retry: false
      }
    }
  }));

  // Handle Confetti Celebration on completion
  useEffect(() => {
    const triggerConfetti = (event: Event) => {
      const customEvent = event as CustomEvent;
      const { courseId, certId } = customEvent.detail || {};
      
      import('canvas-confetti').then((confetti) => {
        // Double burst for visual impact
        confetti.default({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6, x: 0.3 }
        });
        confetti.default({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6, x: 0.7 }
        });
      });
    };

    window.addEventListener('celebrate-completion', triggerConfetti);
    return () => {
      window.removeEventListener('celebrate-completion', triggerConfetti);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
export default Providers;
