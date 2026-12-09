import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { PageRoute } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ChatAssistant } from './components/ChatAssistant';
import { CustomCursor } from './components/CustomCursor';
import { HeadAndTrackingManager } from './components/HeadAndTrackingManager';
import { SiteDataProvider } from './context/SiteDataContext';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { BlogPage } from './pages/BlogPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import { CustomPageView } from './pages/CustomPageView';

const VALID_ROUTES: PageRoute[] = [
  'home',
  'about',
  'services',
  'portfolio',
  'blog',
  'contact',
  'admin',
  'custom',
];

interface ParsedRoute {
  page: PageRoute;
  blogSlug: string | null;
  customSlug: string | null;
}

const normalizeSegment = (raw: string): string =>
  raw.split('?')[0].replace(/^\/+|\/+$/g, '').toLowerCase();

const parseSegments = (normalized: string): ParsedRoute => {
  if (normalized === '' || normalized === 'home') {
    return { page: 'home', blogSlug: null, customSlug: null };
  }

  const [head, ...rest] = normalized.split('/');
  if (head === 'blog') {
    const slug = rest.length > 0 ? rest.join('/') : null;
    return { page: 'blog', blogSlug: slug || null, customSlug: null };
  }

  if (head !== 'custom' && VALID_ROUTES.includes(head as PageRoute)) {
    return { page: head as PageRoute, blogSlug: null, customSlug: null };
  }

  return { page: 'custom', blogSlug: null, customSlug: head };
};

const resolveRouteFromLocation = (): ParsedRoute => {
  const rawHash = window.location.hash;

  if (rawHash) {
    const hashRoute = normalizeSegment(rawHash.replace(/^#/, ''));
    return parseSegments(hashRoute);
  }

  const rawPath = window.location.pathname;
  if (rawPath === '/' || rawPath === '') {
    return { page: 'home', blogSlug: null, customSlug: null };
  }

  return parseSegments(normalizeSegment(rawPath));
};

export const App: React.FC = () => {
  const initial = resolveRouteFromLocation();
  const [currentPage, setCurrentPage] = useState<PageRoute>(initial.page);
  const [activeBlogSlug, setActiveBlogSlug] = useState<string | null>(initial.blogSlug);
  const [activeCustomSlug, setActiveCustomSlug] = useState<string | null>(initial.customSlug);
  const [selectedServiceForContact, setSelectedServiceForContact] = useState<string | undefined>(
    undefined
  );

  const navigateTo = (page: PageRoute, optionOrSlug?: string) => {
    if (page === 'custom') {
      const slug = (optionOrSlug || '').trim().toLowerCase();
      if (!slug) {
        navigateTo('home');
        return;
      }
      setCurrentPage('custom');
      setActiveCustomSlug(slug);
      setActiveBlogSlug(null);

      const targetHash = `#/${slug}`;
      if (window.location.pathname === '/admin') {
        window.history.pushState(null, '', `/${targetHash}`);
      } else if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (page === 'contact' && optionOrSlug) {
      setSelectedServiceForContact(optionOrSlug);
    }

    const nextPage: PageRoute = VALID_ROUTES.includes(page) ? page : 'home';
    setCurrentPage(nextPage);
    setActiveBlogSlug(null);
    setActiveCustomSlug(null);

    if (nextPage === 'admin') {
      if (window.location.hash) {
        window.history.pushState(null, '', '/admin');
      } else if (window.location.pathname !== '/admin') {
        window.history.pushState(null, '', '/admin');
      }
    } else {
      const targetHash = nextPage === 'home' ? '#/' : `#/${nextPage}`;
      if (window.location.pathname === '/admin') {
        window.history.pushState(null, '', `/${targetHash}`);
      } else if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectBlogPost = (slug: string | null) => {
    setCurrentPage('blog');
    setActiveBlogSlug(slug);
    setActiveCustomSlug(null);
    const targetHash = slug ? `#/blog/${slug}` : '#/blog';
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const syncRoute = () => {
      const resolved = resolveRouteFromLocation();
      setCurrentPage((prev) => (prev === resolved.page ? prev : resolved.page));
      setActiveBlogSlug((prev) => (prev === resolved.blogSlug ? prev : resolved.blogSlug));
      setActiveCustomSlug((prev) => (prev === resolved.customSlug ? prev : resolved.customSlug));
    };

    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={navigateTo} />;
      case 'about':
        return <AboutPage onNavigate={navigateTo} />;
      case 'services':
        return <ServicesPage onNavigate={navigateTo} />;
      case 'portfolio':
        return <PortfolioPage onNavigate={navigateTo} />;
      case 'blog':
        return (
          <BlogPage
            onNavigate={navigateTo}
            activeSlug={activeBlogSlug}
            onSelectPost={selectBlogPost}
          />
        );
      case 'contact':
        return <ContactPage initialService={selectedServiceForContact} />;
      case 'custom':
        return (
          <CustomPageView
            slug={activeCustomSlug || ''}
            onNavigate={navigateTo}
          />
        );
      case 'admin':
        return <AdminPage onNavigate={navigateTo} />;
      default:
        return <HomePage onNavigate={navigateTo} />;
    }
  };

  const isAdminRoute = currentPage === 'admin';

  return (
    <MotionConfig reducedMotion="user">
      <SiteDataProvider>
        <HeadAndTrackingManager
          currentPage={currentPage}
          activeBlogSlug={activeBlogSlug}
          activeCustomSlug={activeCustomSlug}
        />

        {isAdminRoute ? (
          <div className="min-h-screen bg-[#F8F9FB] text-[#171717] font-sans selection:bg-[#E50914] selection:text-white">
            <AdminPage onNavigate={navigateTo} />
          </div>
        ) : (
          <div className="min-h-screen bg-white text-[#171717] flex flex-col font-sans selection:bg-[#E50914] selection:text-white overflow-x-clip">
            <CustomCursor />
            <Navbar
              currentPage={currentPage}
              activeCustomSlug={activeCustomSlug}
              onNavigate={navigateTo}
            />

            <main className="flex-grow">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${currentPage}-${activeBlogSlug || activeCustomSlug || 'index'}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  {renderCurrentPage()}
                </motion.div>
              </AnimatePresence>
            </main>

            <Footer onNavigate={navigateTo} />
            <ChatAssistant onNavigate={navigateTo} />
          </div>
        )}
      </SiteDataProvider>
    </MotionConfig>
  );
};

export default App;
