import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { CustomPage, PageRoute } from '../types';
import { useSiteData } from '../context/SiteDataContext';
import { ArrowRightIcon } from '../components/Icons';
import { Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { ResponsiveVideo, isSafeVideoUrl } from '../components/ResponsiveVideo';
import { Link } from '../components/Link';

interface CustomPageViewProps {
  slug: string;
  onNavigate: (page: PageRoute, optionOrSlug?: string) => void;
}

const BUILTIN_ROUTES = new Set<PageRoute>([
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
]);

export const CustomPageView: React.FC<CustomPageViewProps> = ({ slug, onNavigate }) => {
  const { customPages } = useSiteData();

  const page: CustomPage | undefined = customPages.find(
    (p) => p.slug === slug && p.published
  );

  const resolveInternalPath = (target?: string): string => {
    const clean = (target || '').trim();
    if (!clean) return '/contact';

    if (clean.startsWith('#/') || clean.startsWith('/')) {
      const normalized = clean.replace(/^#?\//, '').replace(/\/+$/, '').toLowerCase();
      if (!normalized || normalized === 'home') return '/';
      if (normalized.startsWith('services/')) return `/services/${normalized.slice('services/'.length)}`;
      if (normalized.startsWith('portfolio/')) return `/portfolio/${normalized.slice('portfolio/'.length)}`;
      if (normalized.startsWith('blog/')) return `/blog/${normalized.slice('blog/'.length)}`;
      if (BUILTIN_ROUTES.has(normalized as PageRoute)) return `/${normalized}`;
      return `/${normalized}`;
    }

    return '/contact';
  };

  const isExternalUrl = (target?: string): string | null => {
    const clean = (target || '').trim();
    if (!clean) return null;
    try {
      const parsed = new URL(clean);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return clean;
      }
    } catch {
      return null;
    }
    return null;
  };

  if (!page) {
    return (
      <div className="bg-white py-24 sm:py-32">
        <div className="max-w-xl mx-auto px-4 text-center space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
            Page Unavailable
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#171717]">
            Page Not Found
          </h1>
          <p className="text-sm text-[#626262] leading-relaxed">
            The page &ldquo;/{slug}&rdquo; could not be found or is currently saved as a draft.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="btn-brand-primary inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#C6000D] text-white px-6 py-3 rounded-xl text-sm font-bold cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const heroExternal = isExternalUrl(page.heroCtaTarget);

  return (
    <div className="bg-white">
      {/* Hero Banner */}
      <section className="py-16 sm:py-24 bg-[#F8F9FB] border-b border-[#E7E7E7]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4"
        >
          {page.heroEyebrow && (
            <span className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
              {page.heroEyebrow}
            </span>
          )}
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#171717] tracking-tight text-balance">
            {page.heroTitle || page.title}
          </h1>
          {page.heroSubtitle && (
            <p className="text-sm sm:text-lg text-[#626262] leading-relaxed max-w-2xl mx-auto">
              {page.heroSubtitle}
            </p>
          )}

          {page.heroCtaLabel && (
            <div className="pt-3">
              {heroExternal ? (
                <a
                  href={heroExternal}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-brand-primary group bg-[#E50914] hover:bg-[#C6000D] text-white px-7 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-sm inline-flex items-center gap-2"
                >
                  <span>{page.heroCtaLabel}</span>
                  <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </a>
              ) : (
                <Link
                  to={resolveInternalPath(page.heroCtaTarget)}
                  className="btn-brand-primary group bg-[#E50914] hover:bg-[#C6000D] text-white px-7 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>{page.heroCtaLabel}</span>
                  <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              )}
            </div>
          )}
          {isSafeVideoUrl(page.heroVideoUrl) && (
            <div className="pt-4 max-w-3xl mx-auto">
              <ResponsiveVideo src={page.heroVideoUrl} title={page.heroTitle || page.title} />
            </div>
          )}
        </motion.div>
      </section>

      {/* Dynamic Page Sections */}
      {page.sections.map((section, idx) => {
        const bgAlt = idx % 2 === 1;

        if (section.type === 'cta') {
          const external = isExternalUrl(section.buttonTarget);
          return (
            <section key={section.id} className="py-16 sm:py-20 bg-[#171717] text-white">
              <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
                {section.heading && (
                  <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                    {section.heading}
                  </h2>
                )}
                {section.body && (
                  <p className="text-sm sm:text-base text-gray-300 max-w-xl mx-auto leading-relaxed whitespace-pre-line">
                    {section.body}
                  </p>
                )}
                {isSafeVideoUrl(section.videoUrl) && (
                  <div className="pt-2 max-w-3xl mx-auto">
                    <ResponsiveVideo src={section.videoUrl} title={section.heading || page.title} />
                  </div>
                )}
                {section.buttonLabel && (
                  <div className="pt-2">
                    {external ? (
                      <a
                        href={external}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-brand-primary bg-[#E50914] hover:bg-[#C6000D] text-white px-8 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-lg inline-flex items-center gap-2"
                      >
                        <span>{section.buttonLabel}</span>
                        <ArrowRightIcon className="w-4 h-4" />
                      </a>
                    ) : (
                      <Link
                        to={resolveInternalPath(section.buttonTarget)}
                        className="btn-brand-primary bg-[#E50914] hover:bg-[#C6000D] text-white px-8 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-lg inline-flex items-center gap-2 cursor-pointer"
                      >
                        <span>{section.buttonLabel}</span>
                        <ArrowRightIcon className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                )}
              </Reveal>
            </section>
          );
        }

        if (section.type === 'cards') {
          const cards = section.items || [];
          return (
            <section
              key={section.id}
              className={`py-16 sm:py-20 border-b border-[#E7E7E7] ${
                bgAlt ? 'bg-[#F8F9FB]' : 'bg-white'
              }`}
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <Reveal className="max-w-3xl mb-10 space-y-2">
                  {section.heading && (
                    <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171717] tracking-tight">
                      {section.heading}
                    </h2>
                  )}
                  {section.body && (
                    <p className="text-sm sm:text-base text-[#626262] leading-relaxed">
                      {section.body}
                    </p>
                  )}
                </Reveal>

                <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {cards.map((card, cIdx) => (
                    <StaggerItem key={cIdx}>
                      <div className="h-full p-6 rounded-2xl bg-white border border-[#E7E7E7] shadow-xs hover:border-[#E50914] hover:-translate-y-1 transition-all duration-200">
                        <span className="text-sm font-mono font-bold text-[#E50914]">
                          {String(cIdx + 1).padStart(2, '0')}
                        </span>
                        <h3 className="text-base sm:text-lg font-bold text-[#171717] mt-2 mb-2">
                          {card.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#626262] leading-relaxed">
                          {card.desc}
                        </p>
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerGrid>

                {isSafeVideoUrl(section.videoUrl) && (
                  <div className="pt-8 max-w-4xl mx-auto">
                    <ResponsiveVideo src={section.videoUrl} title={section.heading || page.title} />
                  </div>
                )}
              </div>
            </section>
          );
        }

        // Standard Text / Editorial Block
        return (
          <section
            key={section.id}
            className={`py-16 sm:py-20 border-b border-[#E7E7E7] ${
              bgAlt ? 'bg-[#F8F9FB]' : 'bg-white'
            }`}
          >
            <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
              {section.heading && (
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717] tracking-tight">
                  {section.heading}
                </h2>
              )}
              {section.body && (
                <div className="space-y-4 text-sm sm:text-base text-[#626262] leading-relaxed whitespace-pre-line">
                  {section.body}
                </div>
              )}
              {isSafeVideoUrl(section.videoUrl) && (
                <div className="pt-3">
                  <ResponsiveVideo src={section.videoUrl} title={section.heading || page.title} />
                </div>
              )}
            </Reveal>
          </section>
        );
      })}
    </div>
  );
};
