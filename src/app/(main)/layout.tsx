'use client';

import type { ReactNode } from 'react';
import AppSidebar from '@/components/app-sidebar';
import { useReminders } from '@/hooks/use-reminders';

export default function MainLayout({ children }: { children: ReactNode }) {
  // Initialize reminder check interval globally for the main app section
  useReminders();
  
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        {children}
      </main>
    </div>
  );
}
