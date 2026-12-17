import type { ReactNode } from 'react';

import { Footer } from '@/components/Footer/Footer';
import { Header } from '@/components/Header/Header';

export interface MainLayoutProps {
  children: ReactNode;
}

/** Header / content / footer shell shared by every page. */
export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        className="absolute left-2 top-2 z-10 -translate-y-[200%] rounded-field bg-surface px-4 py-2 text-form text-primary shadow-card transition-transform duration-150 focus-visible:translate-y-0"
        href="#main-content"
      >
        Skip to main content
      </a>
      <Header />
      <main className="flex flex-1 flex-col pb-8" id="main-content">
        {children}
      </main>
      <Footer />
    </div>
  );
}
