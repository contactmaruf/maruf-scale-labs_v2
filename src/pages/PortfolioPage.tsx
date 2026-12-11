import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { PageRoute, ProjectItem } from '../types';
import { ProjectModal } from '../components/ProjectModal';
import { ArrowRightIcon, CheckCircleIcon } from '../components/Icons';
import { Reveal } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { ResponsiveVideo, isSafeVideoUrl } from '../components/ResponsiveVideo';
import { getProjectSlug } from '../utils/serviceSlug';
import { Link } from '../components/Link';

interface PortfolioPageProps {
  onNavigate: (page: PageRoute, serviceCategory?: string) => void;
  activeSlug?: string | null;
}

function isSafeExternalUrl(url?: string): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const PortfolioPage: React.FC<PortfolioPageProps> = ({ onNavigate, activeSlug }) => {
  const { projects, pagesContent } = useSiteData();
  const portfolio = pagesContent.portfolio;
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const activeProject: ProjectItem | undefined = activeSlug
    ? projects.find((item) => getProjectSlug(item) === activeSlug || item.id === activeSlug)
    : undefined;

  const filterCategories = useMemo(() => {
    const dynamicCategories = Array.from(
      new Set(projects.map((item) => item.category).filter(Boolean))
    );
    return [
      { label: 'All Projects', value: 'All' },
      ...dynamicCategories.map((cat) => ({ label: cat, value: cat })),
    ];
  }, [projects]);

  const filteredProjects =
    activeFilter === 'All'
      ? projects
      : projects.filter((item) => item.category === activeFilter);

  // Unknown /portfolio/<invalid-slug> fallback
  if (activeSlug && !activeProject) {
    return (
      <div className="bg-white py-24 sm:py-32">
        <div className="max-w-xl mx-auto px-4 text-center space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
            Project Not Found
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#171717]">
            Project Page Unavailable
          </h1>
          <p className="text-sm text-[#626262] leading-relaxed">
            The project &ldquo;/portfolio/{activeSlug}&rdquo; could not be found. Browse our full
            portfolio to inspect our active case studies.
          </p>
          <div className="pt-2">
            <Link
              to="/portfolio"
              className="btn-brand-primary inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#C6000D] text-white px-6 py-3 rounded-xl text-sm font-bold cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>View All Projects</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Dedicated crawlable Project Case Study Page (/portfolio/:slug)
  if (activeProject) {
    const otherProjects = projects.filter((p) => p.id !== activeProject.id).slice(0, 3);
    return (
      <div className="bg-white">
        <section className="py-12 sm:py-20 bg-[#F8F9FB] border-b border-[#E7E7E7]">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6"
          >
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-[#626262]">
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-1.5 hover:text-[#E50914] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Projects</span>
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-[#171717] truncate">{activeProject.title}</span>
            </nav>

            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider">
              <span className="text-[#E50914]">{activeProject.category}</span>
              <span aria-hidden="true" className="text-[#626262]">&middot;</span>
              <span className="text-[#626262]">{activeProject.typeLabel}</span>
            </div>

            <div className="space-y-4">
              <h1 className="text-3xl sm:text-5xl font-extrabold text-[#171717] tracking-tight text-balance">
                {activeProject.title}
              </h1>
              <p className="text-base sm:text-lg text-[#626262] leading-relaxed max-w-3xl">
                {activeProject.fullDesc || activeProject.shortDesc}
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <Link
                to="/contact"
                contactService={activeProject.category}
                className="btn-brand-primary group bg-[#E50914] hover:bg-[#C6000D] text-white px-6 py-3.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Inquire About Similar Project</span>
                <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              {isSafeExternalUrl(activeProject.liveUrl) && (
                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-brand-secondary bg-white border border-[#E7E7E7] hover:border-[#E50914] text-[#171717] px-5 py-3.5 rounded-xl text-sm font-bold inline-flex items-center gap-2"
                >
                  <span>Live Preview</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              {isSafeExternalUrl(activeProject.githubUrl) && (
                <a
                  href={activeProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-brand-secondary bg-white border border-[#E7E7E7] hover:border-[#E50914] text-[#171717] px-5 py-3.5 rounded-xl text-sm font-bold inline-flex items-center gap-2"
                >
                  <span>Repository</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </motion.div>
        </section>

        <section className="py-14 sm:py-20 bg-white border-b border-[#E7E7E7]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="rounded-2xl overflow-hidden border border-[#E7E7E7] bg-[#F8F9FB]">
              {isSafeVideoUrl(activeProject.videoUrl) ? (
                <ResponsiveVideo src={activeProject.videoUrl} title={activeProject.title} />
              ) : (
                <img
                  src={activeProject.image}
                  alt={activeProject.imageAlt || activeProject.title}
                  className="w-full max-h-[65vh] object-cover block"
                />
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-[#F8F9FB] border border-[#E7E7E7] rounded-2xl p-6 sm:p-8 space-y-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#171717]">
                  Key Deliverables
                </h2>
                <ul className="space-y-2.5">
                  {activeProject.deliverables.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[#171717]">
                      <CheckCircleIcon className="w-4 h-4 text-[#E50914] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#F8F9FB] border border-[#E7E7E7] rounded-2xl p-6 sm:p-8 space-y-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#171717]">
                  Tools &amp; Architecture
                </h2>
                <div className="flex flex-wrap gap-2">
                  {activeProject.tools.map((tool, idx) => (
                    <span
                      key={idx}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white border border-[#E7E7E7] text-[#171717]"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {otherProjects.length > 0 && (
          <section className="py-14 sm:py-16 bg-[#F8F9FB]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#171717]">
                  More Portfolio Work
                </h2>
                <Link
                  to="/portfolio"
                  className="text-xs font-bold text-[#E50914] hover:text-[#C6000D] inline-flex items-center gap-1"
                >
                  <span>View all projects</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {otherProjects.map((other) => (
                  <Link
                    key={other.id}
                    to={`/portfolio/${getProjectSlug(other)}`}
                    className="group bg-white border border-[#E7E7E7] hover:border-[#E50914] rounded-xl overflow-hidden transition-all duration-200 flex flex-col"
                  >
                    <div className="p-5 space-y-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#E50914]">
                        {other.category}
                      </span>
                      <div className="text-sm font-bold text-[#171717] group-hover:text-[#E50914] transition-colors">
                        {other.title}
                      </div>
                      <p className="text-xs text-[#626262] line-clamp-2">{other.shortDesc}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white">
      {/* Header Banner */}
      <section className="py-16 sm:py-24 bg-[#F8F9FB] border-b border-[#E7E7E7]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4"
        >
          <span className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
            {portfolio.bannerEyebrow}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#171717] tracking-tight text-balance">
            {portfolio.bannerHeading}
          </h1>
          <p className="text-sm sm:text-base text-[#626262] leading-relaxed max-w-2xl mx-auto">
            {portfolio.bannerSubtitle}
          </p>
        </motion.div>
      </section>

      {/* Filter Tabs */}
      <section className="py-6 bg-white/95 border-b border-[#E7E7E7] sticky top-20 z-30 backdrop-blur-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {filterCategories.map((tab) => {
              const isSelected = activeFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  onClick={() => setActiveFilter(tab.value)}
                  className={`relative px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'text-white shadow-sm'
                      : 'btn-brand-secondary bg-[#F8F9FB] text-[#171717] border border-[#E7E7E7]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="portfolio-filter-bg"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-[#E50914] rounded-lg"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Optional Portfolio Showcase Video */}
      {isSafeVideoUrl(portfolio.sectionVideoUrl) && (
        <section className="py-10 sm:py-14 bg-white border-b border-[#E7E7E7]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <ResponsiveVideo src={portfolio.sectionVideoUrl} title={portfolio.bannerHeading} />
          </div>
        </section>
      )}

      {/* Projects Grid */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((project, idx) => {
              const projectSlug = getProjectSlug(project);
              return (
                <motion.div
                  layout
                  key={project.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.36, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="bg-white border border-[#E7E7E7] rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-[#E50914] hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between group"
                >
                  <div>
                    <Link
                      to={`/portfolio/${projectSlug}`}
                      aria-label={`View ${project.title}`}
                      className="block relative h-56 bg-[#F8F9FB] overflow-hidden"
                    >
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
                      <div className="absolute top-3 left-3 flex gap-2">
                        <span className="bg-white/95 text-[11px] font-bold text-[#171717] px-2.5 py-1 rounded shadow-xs">
                          {project.typeLabel}
                        </span>
                      </div>
                    </Link>

                    <div className="p-6">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#E50914] mb-1">
                        {project.category}
                      </div>
                      <h3 className="text-lg font-bold text-[#171717] group-hover:text-[#E50914] transition-colors mb-2">
                        <Link to={`/portfolio/${projectSlug}`}>
                          {project.title}
                        </Link>
                      </h3>
                      <p className="text-xs sm:text-sm text-[#626262] leading-relaxed line-clamp-3">
                        {project.shortDesc}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2">
                    <Link
                      to={`/portfolio/${projectSlug}`}
                      className="btn-brand-secondary group/btn w-full py-2.5 rounded-lg border border-[#E7E7E7] hover:bg-red-50/50 text-xs sm:text-sm font-semibold text-[#171717] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>View Project Overview</span>
                      <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-1" />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 sm:py-20 bg-[#F8F9FB] border-t border-[#E7E7E7]">
        <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
            {portfolio.ctaEyebrow}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171717]">
            {portfolio.ctaHeading}
          </h2>
          <p className="text-sm sm:text-base text-[#626262] max-w-lg mx-auto">
            {portfolio.ctaSubtitle}
          </p>
          <div className="pt-2">
            <Link
              to="/contact"
              className="btn-brand-primary group bg-[#E50914] hover:bg-[#C6000D] text-white px-8 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{portfolio.ctaButtonLabel}</span>
              <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* Project Detail Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
};
