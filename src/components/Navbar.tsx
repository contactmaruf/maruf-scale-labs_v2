import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useMotionValueEvent } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { PageRoute } from '../types';
import { MenuIcon, CloseIcon } from './Icons';
import { useSiteData } from '../context/SiteDataContext';
import { getServiceSlug } from '../utils/serviceSlug';
import { Link } from './Link';

interface NavbarProps {
  currentPage: PageRoute;
  activeServiceSlug?: string | null;
  activeCustomSlug?: string | null;
  onNavigate: (page: PageRoute, optionOrSlug?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  activeServiceSlug,
  activeCustomSlug,
  onNavigate,
}) => {
  const { profile, skills, customPages } = useSiteData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [desktopServicesOpen, setDesktopServicesOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const servicesDropdownRef = useRef<HTMLDivElement | null>(null);
  const closeTimeoutRef = useRef<number | null>(null);

  const { scrollY, scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const nextScrolled = latest > 10;
    setIsScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
  });

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      } else {
        setDesktopServicesOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!desktopServicesOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        servicesDropdownRef.current &&
        !servicesDropdownRef.current.contains(e.target as Node)
      ) {
        setDesktopServicesOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDesktopServicesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [desktopServicesOpen]);

  useEffect(() => {
    if (currentPage === 'services' && activeServiceSlug) {
      setMobileServicesOpen(true);
    }
  }, [currentPage, activeServiceSlug]);

  const navLinks: { label: string; page: PageRoute; customSlug?: string }[] = [
    { label: 'Home', page: 'home' },
    { label: 'About', page: 'about' },
    { label: 'Services', page: 'services' },
    { label: 'Portfolio', page: 'portfolio' },
    { label: 'Blog', page: 'blog' },
    { label: 'Contact', page: 'contact' },
    ...customPages
      .filter((p) => p.published && p.showInNav)
      .map((p) => ({ label: p.title, page: 'custom' as PageRoute, customSlug: p.slug })),
  ];

  const buildNavHref = (page: PageRoute, optionOrSlug?: string): string => {
    if (page === 'home') return '/';
    if (page === 'services') return optionOrSlug ? `/services/${optionOrSlug}` : '/services';
    if (page === 'custom') return optionOrSlug ? `/${optionOrSlug}` : '/';
    return `/${page}`;
  };

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setDesktopServicesOpen(false);
  };

  const openServicesDropdown = () => {
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setDesktopServicesOpen(true);
  };

  const scheduleCloseServicesDropdown = () => {
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = window.setTimeout(() => {
      setDesktopServicesOpen(false);
      closeTimeoutRef.current = null;
    }, 120);
  };

  const brandTokens = profile.brandName.trim().split(' ');

  return (
    <header
      className={`sticky top-0 z-50 border-b border-[#E7E7E7] transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md shadow-[0_8px_24px_rgba(23,23,23,0.06)]'
          : 'bg-[#FFFFFF] shadow-[0_1px_6px_rgba(0,0,0,0.03)]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Brand Wordmark */}
          <Link
            to="/"
            onClick={closeMenus}
            className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914] rounded-md p-1 group cursor-pointer"
            aria-label={`${profile.brandName} Homepage`}
          >
            <div className="w-8 h-8 rounded bg-[#171717] flex items-center justify-center transition-colors duration-200 group-hover:bg-[#E50914] shrink-0">
              <span className="w-2.5 h-2.5 bg-[#E50914] group-hover:bg-white rounded-xs transform rotate-45 transition-colors"></span>
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-[17px] sm:text-[18px] tracking-wide text-[#171717] leading-none whitespace-nowrap uppercase">
                {brandTokens.length === 3 ? (
                  <>
                    {brandTokens[0]} <span className="text-[#E50914]">{brandTokens[1]}</span> {brandTokens[2]}
                  </>
                ) : (
                  profile.brandName
                )}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1 xl:space-x-2" aria-label="Main Navigation">
            {navLinks.map((item) => {
              const isActive =
                item.page === 'custom'
                  ? currentPage === 'custom' && activeCustomSlug === item.customSlug
                  : currentPage === item.page;

              if (item.page === 'services') {
                return (
                  <div
                    key="services-dropdown"
                    ref={servicesDropdownRef}
                    className="relative flex items-center"
                    onMouseEnter={openServicesDropdown}
                    onMouseLeave={scheduleCloseServicesDropdown}
                  >
                    <Link
                      to="/services"
                      onClick={closeMenus}
                      aria-current={isActive ? 'page' : undefined}
                      className={`pl-3.5 pr-1 py-2 text-sm transition-all duration-150 relative whitespace-nowrap font-medium cursor-pointer ${
                        isActive
                          ? 'text-[#E50914] font-semibold'
                          : 'text-[#171717] hover:text-[#E50914]'
                      }`}
                    >
                      {item.label}
                      {isActive && (
                        <motion.span
                          layoutId="nav-active-underline"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute bottom-0 left-3 right-0 h-0.5 bg-[#E50914] rounded-full"
                        />
                      )}
                    </Link>

                    <button
                      type="button"
                      onClick={() => setDesktopServicesOpen((prev) => !prev)}
                      aria-expanded={desktopServicesOpen}
                      aria-label="Toggle Services submenu"
                      className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                        isActive || desktopServicesOpen
                          ? 'text-[#E50914]'
                          : 'text-[#626262] hover:text-[#E50914]'
                      }`}
                    >
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-150 ${
                          desktopServicesOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {desktopServicesOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute left-0 top-full pt-2 w-72 z-50"
                        >
                          <div className="bg-white border border-[#E7E7E7] rounded-xl shadow-xl py-2 overflow-hidden">
                            <Link
                              to="/services"
                              onClick={closeMenus}
                              className={`w-full text-left px-4 py-2.5 text-xs font-bold border-b border-[#E7E7E7] transition-colors cursor-pointer flex items-center justify-between ${
                                currentPage === 'services' && !activeServiceSlug
                                  ? 'text-[#E50914] bg-[#F8F9FB]'
                                  : 'text-[#171717] hover:bg-[#F8F9FB] hover:text-[#E50914]'
                              }`}
                            >
                              <span>All Services Overview</span>
                              <span className="text-[11px] font-mono text-[#626262]">
                                {skills.length}
                              </span>
                            </Link>

                            <div className="py-1 max-h-[65vh] overflow-y-auto">
                              {skills.map((svc) => {
                                const slug = getServiceSlug(svc);
                                const isSubActive =
                                  currentPage === 'services' &&
                                  (activeServiceSlug === slug || activeServiceSlug === svc.id);
                                return (
                                  <Link
                                    key={svc.id}
                                    to={`/services/${slug}`}
                                    onClick={closeMenus}
                                    className={`w-full text-left px-4 py-2.5 text-xs transition-colors cursor-pointer block ${
                                      isSubActive
                                        ? 'text-[#E50914] font-bold bg-[#F8F9FB]'
                                        : 'text-[#171717] font-medium hover:bg-[#F8F9FB] hover:text-[#E50914]'
                                    }`}
                                  >
                                    {svc.title}
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <Link
                  key={`${item.page}-${item.customSlug || 'core'}`}
                  to={buildNavHref(item.page, item.customSlug)}
                  onClick={closeMenus}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3.5 py-2 text-sm transition-all duration-150 relative whitespace-nowrap font-medium cursor-pointer ${
                    isActive
                      ? 'text-[#E50914] font-semibold'
                      : 'text-[#171717] hover:text-[#E50914]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#E50914] rounded-full"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Primary CTA */}
          <div className="hidden lg:flex items-center shrink-0">
            <Link
              to="/contact"
              onClick={closeMenus}
              className="btn-brand-primary bg-[#E50914] hover:bg-[#C6000D] text-white px-5 py-2.5 rounded-lg text-sm font-semibold shadow-[0_2px_8px_rgba(229,9,20,0.18)] whitespace-nowrap cursor-pointer inline-flex items-center justify-center"
            >
              Let&apos;s Talk
            </Link>
          </div>

          {/* Mobile & Tablet Menu Hamburger */}
          <div className="flex lg:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-[#171717] hover:text-[#E50914] hover:bg-[#F8F9FB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-panel"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <CloseIcon className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-nav-panel"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden bg-white border-b border-[#E7E7E7] px-4 pt-3 pb-6 space-y-2 shadow-xl max-h-[calc(100dvh-5rem)] overflow-y-auto"
          >
            {navLinks.map((item) => {
              const isActive =
                item.page === 'custom'
                  ? currentPage === 'custom' && activeCustomSlug === item.customSlug
                  : currentPage === item.page;

              if (item.page === 'services') {
                return (
                  <div key="mobile-services-group" className="space-y-1">
                    <div className="flex items-center gap-1">
                      <Link
                        to="/services"
                        onClick={closeMenus}
                        className={`flex-1 text-left px-4 py-3 rounded-lg text-base transition-colors cursor-pointer ${
                          isActive && !activeServiceSlug
                            ? 'bg-[#F8F9FB] text-[#E50914] font-bold'
                            : isActive
                            ? 'text-[#E50914] font-bold'
                            : 'text-[#171717] font-medium hover:bg-[#F8F9FB] hover:text-[#E50914]'
                        }`}
                      >
                        {item.label}
                      </Link>
                      <button
                        type="button"
                        onClick={() => setMobileServicesOpen((prev) => !prev)}
                        aria-expanded={mobileServicesOpen}
                        aria-label="Expand service sub-pages"
                        className="p-3 rounded-lg text-[#626262] hover:bg-[#F8F9FB] hover:text-[#E50914] cursor-pointer"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-150 ${
                            mobileServicesOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {mobileServicesOpen && (
                      <div className="pl-4 ml-2 border-l border-[#E7E7E7] space-y-1 py-1">
                        <Link
                          to="/services"
                          onClick={closeMenus}
                          className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                            currentPage === 'services' && !activeServiceSlug
                              ? 'bg-[#F8F9FB] text-[#E50914] font-semibold'
                              : 'text-[#626262] hover:bg-[#F8F9FB] hover:text-[#E50914]'
                          }`}
                        >
                          All Services Overview
                        </Link>
                        {skills.map((svc) => {
                          const slug = getServiceSlug(svc);
                          const isSubActive =
                            currentPage === 'services' &&
                            (activeServiceSlug === slug || activeServiceSlug === svc.id);
                          return (
                            <Link
                              key={svc.id}
                              to={`/services/${slug}`}
                              onClick={closeMenus}
                              className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                                isSubActive
                                  ? 'bg-[#F8F9FB] text-[#E50914] font-semibold'
                                  : 'text-[#171717] hover:bg-[#F8F9FB] hover:text-[#E50914]'
                              }`}
                            >
                              {svc.title}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={`${item.page}-${item.customSlug || 'core'}`}
                  to={buildNavHref(item.page, item.customSlug)}
                  onClick={closeMenus}
                  className={`block w-full text-left px-4 py-3 rounded-lg text-base transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#F8F9FB] text-[#E50914] font-bold'
                      : 'text-[#171717] font-medium hover:bg-[#F8F9FB] hover:text-[#E50914]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-2">
              <Link
                to="/contact"
                onClick={closeMenus}
                className="btn-brand-primary block w-full bg-[#E50914] hover:bg-[#C6000D] text-white py-3 rounded-lg text-center font-bold text-sm shadow-sm cursor-pointer"
              >
                Let&apos;s Talk
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scroll Progress Indicator Directly Under Menubar */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-[3px] bg-transparent overflow-hidden pointer-events-none"
      >
        <motion.div
          style={{ scaleX: smoothProgress }}
          className="h-full w-full origin-left bg-gradient-to-r from-[#E50914] via-[#E50914] to-[#C6000D]"
        />
      </div>
    </header>
  );
};
