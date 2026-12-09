import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { PageRoute, ProjectItem } from '../types';
import { ProjectModal } from '../components/ProjectModal';
import { ArrowRightIcon } from '../components/Icons';
import { Reveal } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { ResponsiveVideo, isSafeVideoUrl } from '../components/ResponsiveVideo';

interface PortfolioPageProps {
  onNavigate: (page: PageRoute, serviceCategory?: string) => void;
}

export const PortfolioPage: React.FC<PortfolioPageProps> = ({ onNavigate }) => {
  const { projects, pagesContent } = useSiteData();
  const portfolio = pagesContent.portfolio;
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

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
            {filteredProjects.map((project, idx) => (
              <motion.div
                layout
                key={project.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="bg-white border border-[#E7E7E7] rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-[#E50914] hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-56 bg-[#F8F9FB] overflow-hidden">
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
                  </div>

                  <div className="p-6">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#E50914] mb-1">
                      {project.category}
                    </div>
                    <h3 className="text-lg font-bold text-[#171717] group-hover:text-[#E50914] transition-colors mb-2">
                      {project.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#626262] leading-relaxed line-clamp-3">
                      {project.shortDesc}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2">
                  <button
                    onClick={() => setSelectedProject(project)}
                    className="btn-brand-secondary group/btn w-full py-2.5 rounded-lg border border-[#E7E7E7] hover:bg-red-50/50 text-xs sm:text-sm font-semibold text-[#171717] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>View Project Overview</span>
                    <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-1" />
                  </button>
                </div>
              </motion.div>
            ))}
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
            <button
              onClick={() => onNavigate('contact')}
              className="btn-brand-primary group bg-[#E50914] hover:bg-[#C6000D] text-white px-8 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{portfolio.ctaButtonLabel}</span>
              <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </Reveal>
      </section>

      {/* Project Detail Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onContactClick={(serviceCategory) => onNavigate('contact', serviceCategory)}
      />
    </div>
  );
};
