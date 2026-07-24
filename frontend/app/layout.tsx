import type { Metadata } from 'next';
import { Providers } from '../components/Providers';
import '../app/globals.css';

export const metadata: Metadata = {
  title: 'EduNest - Premium E-Learning Portal',
  description: 'A premium, modern online e-learning platform styled with professional course study plans. Study, track progress, and earn certificates.',
  icons: {
    icon: '/favicon.ico',
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-[#0c0f17] text-gray-100 selection:bg-emerald-500/30 selection:text-emerald-200">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
