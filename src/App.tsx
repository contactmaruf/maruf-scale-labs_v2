import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { PageRoute } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ChatAssistant } from './components/ChatAssistant';
import { CustomCursor } from './components/CustomCursor';
import { HeadAndTrackingManager } from './components/HeadAndTrackingManager';
import { SiteDataProvider } from './context/SiteDataContext';
import { RouterNavigationOptions, RouterProvider } from './context/RouterContext';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { FounderProfilePage } from './pages/FounderProfilePage';
import { ServicesPage } from './pages/ServicesPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { BlogPage } from './pages/BlogPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import { CustomPageView } from './pages/CustomPageView';
import { LegalPage } from './pages/LegalPage';

const VALID_ROUTES: PageRoute[] = [
  'home',
  'about',
  'services',
  'portfolio',
  'blog',
  'contact',
  'privacy-policy',
  'terms-of-service',
  'refund-policy',
  'admin',
  'custom',
];

interface ParsedRoute {
  page: PageRoute;
  aboutSlug: string | null;
  blogSlug: string | null;
  serviceSlug: string | null;
  projectSlug: string | null;
  customSlug: string | null;
}

const normalizeSegment = (raw: string): string =>
  raw.split('?')[0].replace(/^\/+|\/+$/g, '').toLowerCase();

const parseSegments = (normalized: string): ParsedRoute => {
  if (normalized === '' || normalized === 'home') {
    return {
      page: 'home',
      aboutSlug: null,
      blogSlug: null,
      serviceSlug: null,
      projectSlug: null,
      customSlug: null,
    };
  }

  const [head, ...rest] = normalized.split('/');
  if (head === 'about') {
    const slug = rest.length > 0 ? rest.join('/') : null;
    return {
      page: 'about',
      aboutSlug: slug === 'firoj-mahmud-maruf' ? 'firoj-mahmud-maruf' : null,
      blogSlug: null,
      serviceSlug: null,
      projectSlug: null,
      customSlug: null,
    };
  }

  if (head === 'blog') {
    const slug = rest.length > 0 ? rest.join('/') : null;
    return {
      page: 'blog',
      aboutSlug: null,
      blogSlug: slug || null,
      serviceSlug: null,
      projectSlug: null,
      customSlug: null,
    };
  }

  if (head === 'services') {
    const slug = rest.length > 0 ? rest.join('/') : null;
    return {
      page: 'services',
      aboutSlug: null,
      blogSlug: null,
      serviceSlug: slug || null,
      projectSlug: null,
      customSlug: null,
    };
  }

  if (head === 'portfolio') {
    const slug = rest.length > 0 ? rest.join('/') : null;
    return {
      page: 'portfolio',
      aboutSlug: null,
      blogSlug: null,
      serviceSlug: null,
      projectSlug: slug || null,
      customSlug: null,
    };
  }

  if (head === 'privacy') {
    return {
      page: 'privacy-policy',
      aboutSlug: null,
      blogSlug: null,
      serviceSlug: null,
      projectSlug: null,
      customSlug: null,
    };
  }

  if (head === 'terms') {
    return {
      page: 'terms-of-service',
      aboutSlug: null,
      blogSlug: null,
      serviceSlug: null,
      projectSlug: null,
      customSlug: null,
    };
  }

  if (head !== 'custom' && VALID_ROUTES.includes(head as PageRoute)) {
    return {
      page: head as PageRoute,
      aboutSlug: null,
      blogSlug: null,
      serviceSlug: null,
      projectSlug: null,
      customSlug: null,
    };
  }

  return {
    page: 'custom',
    aboutSlug: null,
    blogSlug: null,
    serviceSlug: null,
    projectSlug: null,
    customSlug: head,
  };
};

const buildPath = (page: PageRoute, optionOrSlug?: string): string => {
  if (page === 'home') return '/';
  if (page === 'about') {
    const slug = normalizeSegment(optionOrSlug || '');
    return slug ? `/about/${slug}` : '/about';
  }
  if (page === 'blog') {
    const slug = normalizeSegment(optionOrSlug || '');
    return slug ? `/blog/${slug}` : '/blog';
  }
  if (page === 'services') {
    const slug = normalizeSegment(optionOrSlug || '');
    return slug ? `/services/${slug}` : '/services';
  }
  if (page === 'portfolio') {
    const slug = normalizeSegment(optionOrSlug || '');
    return slug ? `/portfolio/${slug}` : '/portfolio';
  }
  if (page === 'custom') {
    const slug = normalizeSegment(optionOrSlug || '');
    return slug ? `/${slug}` : '/';
  }
  return `/${page}`;
};

const resolveRouteFromLocation = (): ParsedRoute => {
  const rawHash = window.location.hash;

  // Support legacy #/... bookmarks while resolving to clean route state
  if (rawHash && rawHash.startsWith('#/')) {
    const hashRoute = normalizeSegment(rawHash.replace(/^#/, ''));
    return parseSegments(hashRoute);
  }

  const rawPath = window.location.pathname;
  if (rawPath === '/' || rawPath === '') {
    return {
      page: 'home',
      aboutSlug: null,
      blogSlug: null,
      serviceSlug: null,
      projectSlug: null,
      customSlug: null,
    };
  }

  return parseSegments(normalizeSegment(rawPath));
};

export const App: React.FC = () => {
  const initial = resolveRouteFromLocation();
  const [currentPage, setCurrentPage] = useState<PageRoute>(initial.page);
  const [activeAboutSlug, setActiveAboutSlug] = useState<string | null>(initial.aboutSlug);
  const [activeBlogSlug, setActiveBlogSlug] = useState<string | null>(initial.blogSlug);
  const [activeServiceSlug, setActiveServiceSlug] = useState<string | null>(initial.serviceSlug);
  const [activeProjectSlug, setActiveProjectSlug] = useState<string | null>(initial.projectSlug);
  const [activeCustomSlug, setActiveCustomSlug] = useState<string | null>(initial.customSlug);
  const [selectedServiceForContact, setSelectedServiceForContact] = useState<string | undefined>(
    undefined
  );

  // Normalize legacy #/... hashes and /privacy or /terms shortcut paths to canonical URLs
  useEffect(() => {
    const normalizedPath = normalizeSegment(window.location.pathname);
    if (
      (window.location.hash && window.location.hash.startsWith('#/')) ||
      normalizedPath === 'privacy' ||
      normalizedPath === 'terms'
    ) {
      const resolved = resolveRouteFromLocation();
      const cleanPath = buildPath(
        resolved.page,
        resolved.aboutSlug ||
          resolved.blogSlug ||
          resolved.serviceSlug ||
          resolved.projectSlug ||
          resolved.customSlug ||
          undefined
      );
      window.history.replaceState(null, '', cleanPath);
    }
  }, []);

  const pushCleanPath = useCallback((targetPath: string) => {
    if (window.location.pathname !== targetPath || window.location.hash !== '') {
      window.history.pushState(null, '', targetPath);
    }
  }, []);

  const navigateTo = useCallback(
    (page: PageRoute, optionOrSlug?: string) => {
      if (page === 'custom') {
        const slug = normalizeSegment(optionOrSlug || '');
        if (!slug) {
          navigateTo('home');
          return;
        }
        if (slug === 'privacy') {
          navigateTo('privacy-policy');
          return;
        }
        if (slug === 'terms') {
          navigateTo('terms-of-service');
          return;
        }
        setCurrentPage('custom');
        setActiveAboutSlug(null);
        setActiveCustomSlug(slug);
        setActiveBlogSlug(null);
        setActiveServiceSlug(null);
        setActiveProjectSlug(null);
        pushCleanPath(`/${slug}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (page === 'about') {
        const slug = normalizeSegment(optionOrSlug || '');
        const resolvedSlug = slug === 'firoj-mahmud-maruf' ? 'firoj-mahmud-maruf' : null;
        setCurrentPage('about');
        setActiveAboutSlug(resolvedSlug);
        setActiveBlogSlug(null);
        setActiveServiceSlug(null);
        setActiveProjectSlug(null);
        setActiveCustomSlug(null);
        pushCleanPath(buildPath('about', resolvedSlug || undefined));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (page === 'services') {
        const slug = normalizeSegment(optionOrSlug || '');
        setCurrentPage('services');
        setActiveAboutSlug(null);
        setActiveServiceSlug(slug || null);
        setActiveBlogSlug(null);
        setActiveProjectSlug(null);
        setActiveCustomSlug(null);
        pushCleanPath(buildPath('services', slug || undefined));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (page === 'portfolio') {
        const slug = normalizeSegment(optionOrSlug || '');
        setCurrentPage('portfolio');
        setActiveAboutSlug(null);
        setActiveProjectSlug(slug || null);
        setActiveBlogSlug(null);
        setActiveServiceSlug(null);
        setActiveCustomSlug(null);
        pushCleanPath(buildPath('portfolio', slug || undefined));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (page === 'blog') {
        const slug = normalizeSegment(optionOrSlug || '');
        setCurrentPage('blog');
        setActiveAboutSlug(null);
        setActiveBlogSlug(slug || null);
        setActiveServiceSlug(null);
        setActiveProjectSlug(null);
        setActiveCustomSlug(null);
        pushCleanPath(buildPath('blog', slug || undefined));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (page === 'contact') {
        setSelectedServiceForContact(optionOrSlug || undefined);
      }

      const nextPage: PageRoute = VALID_ROUTES.includes(page) ? page : 'home';
      setCurrentPage(nextPage);
      setActiveAboutSlug(null);
      setActiveBlogSlug(null);
      setActiveServiceSlug(null);
      setActiveProjectSlug(null);
      setActiveCustomSlug(null);
      pushCleanPath(buildPath(nextPage));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushCleanPath]
  );

  const navigateToPath = useCallback(
    (to: string, options?: RouterNavigationOptions) => {
      const resolved = parseSegments(normalizeSegment(to));
      if (resolved.page === 'contact') {
        navigateTo('contact', options?.contactService);
        return;
      }
      if (resolved.page === 'about') {
        navigateTo('about', resolved.aboutSlug || undefined);
        return;
      }
      if (resolved.page === 'services') {
        navigateTo('services', resolved.serviceSlug || undefined);
        return;
      }
      if (resolved.page === 'portfolio') {
        navigateTo('portfolio', resolved.projectSlug || undefined);
        return;
      }
      if (resolved.page === 'blog') {
        navigateTo('blog', resolved.blogSlug || undefined);
        return;
      }
      if (resolved.page === 'custom') {
        navigateTo('custom', resolved.customSlug || undefined);
        return;
      }
      navigateTo(resolved.page);
    },
    [navigateTo]
  );

  const selectBlogPost = (slug: string | null) => {
    navigateTo('blog', slug || undefined);
  };

  useEffect(() => {
    const syncRoute = () => {
      const normalizedPath = normalizeSegment(window.location.pathname);
      if (normalizedPath === 'privacy') {
        window.history.replaceState(null, '', '/privacy-policy');
      } else if (normalizedPath === 'terms') {
        window.history.replaceState(null, '', '/terms-of-service');
      }
      const resolved = resolveRouteFromLocation();
      setCurrentPage((prev) => (prev === resolved.page ? prev : resolved.page));
      setActiveAboutSlug((prev) => (prev === resolved.aboutSlug ? prev : resolved.aboutSlug));
      setActiveBlogSlug((prev) => (prev === resolved.blogSlug ? prev : resolved.blogSlug));
      setActiveServiceSlug((prev) => (prev === resolved.serviceSlug ? prev : resolved.serviceSlug));
      setActiveProjectSlug((prev) => (prev === resolved.projectSlug ? prev : resolved.projectSlug));
      setActiveCustomSlug((prev) => (prev === resolved.customSlug ? prev : resolved.customSlug));
    };

    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={navigateTo} />;
      case 'about':
        return activeAboutSlug === 'firoj-mahmud-maruf' ? (
          <FounderProfilePage onNavigate={navigateTo} />
        ) : (
          <AboutPage onNavigate={navigateTo} />
        );
      case 'services':
        return <ServicesPage onNavigate={navigateTo} activeSlug={activeServiceSlug} />;
      case 'portfolio':
        return <PortfolioPage onNavigate={navigateTo} activeSlug={activeProjectSlug} />;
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
      case 'privacy-policy':
      case 'terms-of-service':
      case 'refund-policy':
        return <LegalPage type={currentPage} onNavigate={navigateTo} />;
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
  const currentPathname = buildPath(
    currentPage,
    activeAboutSlug ||
      activeBlogSlug ||
      activeServiceSlug ||
      activeProjectSlug ||
      activeCustomSlug ||
      undefined
  );

  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider pathname={currentPathname} navigateToPath={navigateToPath}>
        <SiteDataProvider>
          <HeadAndTrackingManager
            currentPage={currentPage}
            activeAboutSlug={activeAboutSlug}
            activeBlogSlug={activeBlogSlug}
            activeServiceSlug={activeServiceSlug}
            activeProjectSlug={activeProjectSlug}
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
                activeServiceSlug={activeServiceSlug}
                activeCustomSlug={activeCustomSlug}
                onNavigate={navigateTo}
              />

              <main className="flex-grow">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${currentPage}-${activeAboutSlug || activeBlogSlug || activeServiceSlug || activeProjectSlug || activeCustomSlug || 'index'}`}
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
      </RouterProvider>
    </MotionConfig>
  );
};

export default App;
