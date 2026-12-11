import React from 'react';
import { motion } from 'motion/react';
import { PageRoute, ServiceIconKey } from '../types';
import {
  SparklesIcon,
  TrendingUpIcon,
  VideoIcon,
  CodeIcon,
  LayersIcon,
  SaasIcon,
  PaletteIcon,
  ArrowRightIcon,
} from '../components/Icons';
import { Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { ResponsiveVideo, isSafeVideoUrl } from '../components/ResponsiveVideo';
import { getProjectSlug, getServiceSlug } from '../utils/serviceSlug';
import { Link } from '../components/Link';

interface HomePageProps {
  onNavigate: (page: PageRoute, serviceCategory?: string) => void;
}

function renderServiceIcon(icon: ServiceIconKey, className = 'w-6 h-6') {
  switch (icon) {
    case 'sparkles':
      return <SparklesIcon className={className} />;
    case 'trending':
      return <TrendingUpIcon className={className} />;
    case 'video':
      return <VideoIcon className={className} />;
    case 'code':
      return <CodeIcon className={className} />;
    case 'saas':
      return <SaasIcon className={className} />;
    case 'palette':
      return <PaletteIcon className={className} />;
    default:
      return <LayersIcon className={className} />;
  }
}

function renderStyledHeadline(headline: string) {
  const parts = headline.trim().split(/(?<=[.!?])\s+/);
  if (parts.length >= 2) {
    const first = parts.slice(0, -1).join(' ');
    const last = parts[parts.length - 1];
    return (
      <>
        {first} <span className="text-[#E50914]">{last}</span>
      </>
    );
  }
  const words = headline.trim().split(' ');
  if (words.length >= 3) {
    const splitIdx = Math.ceil(words.length / 2);
    return (
      <>
        {words.slice(0, splitIdx).join(' ')}{' '}
        <span className="text-[#E50914]">{words.slice(splitIdx).join(' ')}</span>
      </>
    );
  }
  return headline;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { profile, skills, projects, pagesContent } = useSiteData();
  const home = pagesContent.home;

  const featuredList = projects.filter((p) => p.featured);
  const showcaseProjects = (featuredList.length >= 3 ? featuredList : projects).slice(0, 3);

  return (
    <div className="bg-[#FFFFFF]">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28 border-b border-[#E7E7E7] bg-white">
        <div className="absolute inset-0 bg-[radial-gradient(#E7E7E7_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Column */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 space-y-6"
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.05 }}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F8F9FB] border border-[#E7E7E7]"
              >
                <span className="w-2 h-2 rounded-full bg-[#E50914] animate-pulse"></span>
                <span className="text-xs font-bold uppercase tracking-widest text-[#171717]">
                  {home.heroBadge}
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1 }}
                className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[#171717] tracking-tight leading-[1.12] break-words text-balance"
              >
                {renderStyledHeadline(profile.headline)}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.16 }}
                className="text-base sm:text-lg lg:text-xl text-[#626262] max-w-2xl leading-relaxed"
              >
                {profile.subheadline}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.22 }}
                className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5"
              >
                <Link
                  to="/contact"
                  className="btn-brand-primary group bg-[#E50914] hover:bg-[#C6000D] text-white px-7 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{home.heroPrimaryCta}</span>
                  <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>

                <Link
                  to="/services"
                  className="btn-brand-secondary bg-white hover:bg-[#F8F9FB] text-[#171717] border border-[#E7E7E7] px-7 py-3.5 rounded-xl font-bold text-sm sm:text-base flex items-center justify-center cursor-pointer"
                >
                  {home.heroSecondaryCta}
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45, delay: 0.3 }}
                className="pt-4 border-t border-[#E7E7E7] max-w-lg flex items-center gap-3"
              >
                {profile.profileImage && (
                  <img
                    src={profile.profileImage}
                    alt={profile.name || profile.brandName}
                    className="w-9 h-9 rounded-full object-cover border border-[#E7E7E7] shrink-0"
                  />
                )}
                <p className="text-xs uppercase tracking-widest font-semibold text-[#626262]">
                  {profile.name ? `${profile.name} • ` : ''}{home.heroTrustLine}
                </p>
              </motion.div>
            </motion.div>

            {/* Right Column: Growth Architecture Card */}
            <motion.div
              initial={{ opacity: 0, y: 22, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.52, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 flex justify-center w-full"
            >
              <div className="w-full max-w-md bg-[#F8F9FB] border border-[#E7E7E7] rounded-3xl p-5 sm:p-7 shadow-[0_4px_24px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgba(0,0,0,0.07)] transition-shadow duration-300">
                <div className="flex items-center justify-between pb-4 border-b border-[#E7E7E7]">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E50914] animate-pulse"></span>
                    <span className="text-xs font-mono font-bold text-[#171717] tracking-wider uppercase">
                      Growth Architecture
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-semibold text-[#171717] bg-white border border-[#E7E7E7] px-2 py-0.5 rounded">
                    Active System
                  </span>
                </div>

                <div className="relative py-4">
                  <svg viewBox="0 0 340 120" className="w-full h-auto" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <line x1="30" y1="60" x2="110" y2="30" stroke="#E7E7E7" strokeWidth="2" strokeDasharray="3 3" />
                    <line x1="30" y1="60" x2="110" y2="90" stroke="#E7E7E7" strokeWidth="2" strokeDasharray="3 3" />
                    <line x1="110" y1="30" x2="210" y2="40" stroke="#E50914" strokeWidth="2" className="animate-signal" />
                    <line x1="110" y1="90" x2="210" y2="80" stroke="#E7E7E7" strokeWidth="2" />
                    <line x1="210" y1="40" x2="300" y2="60" stroke="#E50914" strokeWidth="2.5" className="animate-signal" />
                    <line x1="210" y1="80" x2="300" y2="60" stroke="#E7E7E7" strokeWidth="2" />

                    <circle cx="30" cy="60" r="14" fill="#FFFFFF" stroke="#171717" strokeWidth="2.5" />
                    <text x="30" y="64" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#171717">AI</text>

                    <circle cx="110" cy="30" r="12" fill="#FFFFFF" stroke="#E7E7E7" strokeWidth="2" />
                    <text x="110" y="34" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#626262">DATA</text>

                    <circle cx="110" cy="90" r="12" fill="#FFFFFF" stroke="#E7E7E7" strokeWidth="2" />
                    <text x="110" y="94" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#626262">OPS</text>

                    <circle cx="210" cy="40" r="13" fill="#FFFFFF" stroke="#E50914" strokeWidth="2" />
                    <text x="210" y="44" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#E50914">SCALE</text>

                    <circle cx="210" cy="80" r="12" fill="#FFFFFF" stroke="#E7E7E7" strokeWidth="2" />
                    <text x="210" y="84" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#626262">MEDIA</text>

                    <circle cx="300" cy="60" r="16" fill="#E50914" />
                    <text x="300" y="64" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#FFFFFF">&uarr; ROI</text>
                  </svg>
                </div>

                <div className="space-y-3 pt-2">
                  <div className="bg-white p-3.5 rounded-xl border border-[#E7E7E7] shadow-xs flex items-center justify-between hover:border-[#E50914] hover:-translate-y-0.5 transition-all duration-200">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-red-50 text-[#E50914] flex items-center justify-center font-bold text-xs">
                        AI
                      </div>
                      <div>
                        <div className="text-[11px] text-[#626262] uppercase font-semibold">Workflow Automation</div>
                        <div className="text-sm font-bold text-[#171717]">Operational Efficiency</div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#E50914] bg-red-50 px-2 py-0.5 rounded">Continuous</span>
                  </div>

                  <div className="bg-white p-3.5 rounded-xl border border-[#E7E7E7] shadow-xs flex items-center justify-between hover:border-[#E50914] hover:-translate-y-0.5 transition-all duration-200">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-gray-100 text-[#171717] flex items-center justify-center font-bold text-xs">
                        <TrendingUpIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-[11px] text-[#626262] uppercase font-semibold">Digital Growth Funnels</div>
                        <div className="text-sm font-bold text-[#171717]">Customer Acquisition</div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">High Impact</span>
                  </div>
                </div>

                <div className="pt-4 mt-3 border-t border-[#E7E7E7] text-center">
                  <span className="text-xs text-[#626262]">
                    Engineered for modern high-performance businesses
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. INTRODUCTION SECTION */}
      <section className="py-16 sm:py-20 bg-[#F8F9FB] border-b border-[#E7E7E7]">
        <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="inline-block px-3 py-1 bg-white border border-[#E7E7E7] rounded-full text-xs font-bold text-[#E50914] uppercase tracking-wider">
            {home.whoWeAreBadge}
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171717] tracking-tight">
            {home.whoWeAreHeading}
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-[#626262] leading-relaxed">
            {profile.bio}
          </p>
          {isSafeVideoUrl(home.showcaseVideoUrl) && (
            <div className="pt-4">
              <ResponsiveVideo src={home.showcaseVideoUrl} title={home.whoWeAreHeading} />
            </div>
          )}
        </Reveal>
      </section>

      {/* 3. SERVICES & SKILLS PREVIEW */}
      <section className="py-16 sm:py-24 bg-white border-b border-[#E7E7E7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-bold text-[#E50914] uppercase tracking-wider">{home.servicesEyebrow}</span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171717] mt-1 tracking-tight">
                {home.servicesHeading}
              </h2>
            </div>
            <Link
              to="/services"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#E50914] hover:text-[#C6000D] transition-colors cursor-pointer"
            >
              <span>View detailed service catalog</span>
              <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <StaggerGrid
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              skills.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
            } gap-6`}
          >
            {skills.map((service) => {
              const serviceSlug = getServiceSlug(service);
              return (
                <StaggerItem key={service.id} className="flex">
                  <div className="w-full bg-white border border-[#E7E7E7] rounded-2xl p-6 sm:p-7 shadow-xs hover:shadow-md hover:border-[#E50914] hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between group">
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-[#F8F9FB] border border-[#E7E7E7] text-[#171717] group-hover:bg-[#E50914] group-hover:text-white flex items-center justify-center transition-colors mb-5">
                        {renderServiceIcon(service.icon)}
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-[#171717] mb-2.5">
                        <Link
                          to={`/services/${serviceSlug}`}
                          className="hover:text-[#E50914] transition-colors"
                        >
                          {service.title}
                        </Link>
                      </h3>
                      <p className="text-xs sm:text-sm text-[#626262] leading-relaxed">
                        {service.shortDesc}
                      </p>
                      {service.skills.length > 0 && (
                        <p className="mt-3 text-[11px] font-medium text-[#626262]">
                          {service.skills.slice(0, 3).join(' • ')}
                        </p>
                      )}
                    </div>
                    <Link
                      to={`/services/${serviceSlug}`}
                      className="mt-6 pt-4 border-t border-[#E7E7E7] flex items-center justify-between text-xs font-bold text-[#171717] group-hover:text-[#E50914] transition-colors cursor-pointer"
                    >
                      <span>Explore service</span>
                      <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* 4. WHY CHOOSE US */}
      <section className="py-16 sm:py-20 bg-white border-b border-[#E7E7E7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl mb-12">
            <span className="text-xs font-bold text-[#E50914] uppercase tracking-wider">{home.whyUsEyebrow}</span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171717] mt-1 tracking-tight">
              {home.whyUsHeading}
            </h2>
            <p className="text-sm text-[#626262] mt-2">
              {home.whyUsSubtitle}
            </p>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {home.whyUsItems.map((item, idx) => (
              <StaggerItem key={idx}>
                <div className="h-full p-6 bg-[#F8F9FB] border border-[#E7E7E7] rounded-2xl hover:border-[#E50914] hover:-translate-y-1 transition-all duration-200">
                  <span className="text-2xl font-black text-[#E50914]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="text-base font-bold text-[#171717] mt-3 mb-2">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-[#626262] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 5. OUR PROCESS */}
      <section className="py-16 sm:py-24 bg-[#F8F9FB] border-b border-[#E7E7E7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold text-[#E50914] uppercase tracking-wider">{home.processEyebrow}</span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171717] mt-1 tracking-tight">
              {home.processHeading}
            </h2>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {home.processSteps.map((stepItem, idx) => (
              <StaggerItem key={idx}>
                <div className="h-full bg-white border border-[#E7E7E7] p-6 rounded-2xl shadow-xs hover:border-[#E50914] hover:-translate-y-1 transition-all duration-200">
                  <div className="text-xs font-mono font-bold text-[#E50914] tracking-widest uppercase mb-2">
                    {stepItem.step}
                  </div>
                  <h3 className="text-base font-bold text-[#171717] mb-1.5">{stepItem.title}</h3>
                  <p className="text-xs sm:text-sm text-[#626262] leading-relaxed">
                    {stepItem.desc}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 6. FEATURED PROJECTS PREVIEW */}
      <section className="py-16 sm:py-24 bg-white border-b border-[#E7E7E7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs font-bold text-[#E50914] uppercase tracking-wider">{home.featuredEyebrow}</span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171717] mt-1 tracking-tight">
                {home.featuredHeading}
              </h2>
            </div>
            <Link
              to="/portfolio"
              className="group mt-3 md:mt-0 text-sm font-semibold text-[#E50914] hover:text-[#C6000D] flex items-center gap-1.5 cursor-pointer"
            >
              <span>Browse all {projects.length} projects</span>
              <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {showcaseProjects.map((project) => (
              <StaggerItem key={project.id}>
                <Link
                  to={`/portfolio/${getProjectSlug(project)}`}
                  data-cursor="interactive"
                  className="block h-full bg-white border border-[#E7E7E7] rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-[#E50914] hover:-translate-y-1 transition-all duration-200 cursor-pointer group"
                >
                  <div className="relative h-48 bg-[#F8F9FB] overflow-hidden">
                    {isSafeVideoUrl(project.videoUrl) ? (
                      <ResponsiveVideo
                        variant="card"
                        src={project.videoUrl}
                        title={project.title}
                      />
                    ) : (
                      <img
                        src={project.image}
                        alt={project.imageAlt || project.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    )}
                    <span className="absolute top-3 left-3 bg-white/95 text-[11px] font-bold px-2 py-0.5 rounded text-[#171717] shadow-xs">
                      {project.typeLabel}
                    </span>
                  </div>
                  <div className="p-5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                      {project.category}
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-[#171717] mt-1 group-hover:text-[#E50914] transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#626262] mt-2 line-clamp-2">
                      {project.shortDesc}
                    </p>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 7. FINAL CONTRAST CTA */}
      <section className="py-16 sm:py-20 bg-[#171717] text-white">
        <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
            {home.ctaEyebrow}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            {home.ctaHeading}
          </h2>
          <p className="text-gray-300 max-w-lg mx-auto text-sm sm:text-base leading-relaxed">
            {home.ctaSubtitle}
          </p>
          <div className="pt-2">
            <Link
              to="/contact"
              className="btn-brand-primary inline-block bg-[#E50914] hover:bg-[#C6000D] text-white px-8 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-lg cursor-pointer"
            >
              {home.ctaButtonLabel}
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
};
