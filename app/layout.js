import { Inter } from 'next/font/google';
import AppProviders from '@/context/AppProviders';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

export const metadata = {
  title: 'Classroomly · Attendance register',
  description: 'Class registers and student attendance records.',
  icons: { icon: '/icon.svg', shortcut: '/icon.svg' },
};

const applySavedPreferencesBeforePaint =
  "try{if(localStorage.getItem('classroomly-theme')==='dark')document.documentElement.dataset.theme='dark';if(localStorage.getItem('classroomly-sidebar')==='collapsed')document.documentElement.dataset.sidebar='collapsed'}catch{}";

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applySavedPreferencesBeforePaint }} />
      </head>
      <body className="font-sans">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
