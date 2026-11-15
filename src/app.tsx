import * as React from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';

import { AmbientBackground } from '@/components/ambient-background';
import { AppHeader } from '@/components/app-header';
import { PageTransition } from '@/components/animate-ui/components/page-transition';
import { Home } from '@/features/home';
import { NotFound } from '@/features/not-found';
import { Practice } from '@/features/practice';
import { Review } from '@/features/review';
import { markBooted } from '@/lib/boot';

function ScrollToTop() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export function App() {
  const location = useLocation();
  React.useEffect(() => {
    markBooted();
  }, []);
  return (
    <div className="relative min-h-dvh">
      <AmbientBackground />
      <AppHeader />
      <ScrollToTop />
      <main className="pt-30 lg:pt-16">
        <PageTransition effect="slide">
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/practice" element={<Practice />} />
            <Route path="/review" element={<Review />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </PageTransition>
      </main>
    </div>
  );
}