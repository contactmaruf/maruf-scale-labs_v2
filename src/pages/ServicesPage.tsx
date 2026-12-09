import React from 'react';
import { motion } from 'motion/react';
import { PageRoute, ServiceIconKey } from '../types';
import {
  SparklesIcon,
  TrendingUpIcon,
  VideoIcon,
  CodeIcon,
  LayersIcon,
  CheckCircleIcon,
  ArrowRightIcon,
} from '../components/Icons';
import { Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { ResponsiveVideo, isSafeVideoUrl } from '../components/ResponsiveVideo';

interface ServicesPageProps {
  onNavigate: (page: PageRoute, serviceCategory?: string) => void;
}

function renderServiceIcon(icon: ServiceIconKey) {
  switch (icon) {
    case 'sparkles':
      return <SparklesIcon className="w-6 h-6" />;
    case 'trending':
      return <TrendingUpIcon className="w-6 h-6" />;
    case 'video':
      return <VideoIcon className="w-6 h-6" />;
    case 'code':
      return <CodeIcon className="w-6 h-6" />;
    default:
      return <LayersIcon className="w-6 h-6" />;
  }
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ onNavigate }) => {
  const { skills, pagesContent } = useSiteData();
  const svcContent = pagesContent.services;
  const workflowSteps = svcContent.workflowSteps;

  return (
    <div className="bg-white">
      {/* Header Banner */}
      <section className="py-14 sm:py-20 bg-[#F8F9FB] border-b border-[#E7E7E7]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4"
        >
          <span className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
            {svcContent.bannerEyebrow}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#171717] tracking-tight text-balance">
            {svcContent.bannerHeading}
          </h1>
          <p className="text-sm sm:text-base text-[#626262] leading-relaxed max-w-2xl mx-auto">
            {svcContent.bannerSubtitle}
          </p>
          {isSafeVideoUrl(svcContent.sectionVideoUrl) && (
            <div className="pt-4 max-w-3xl mx-auto">
              <ResponsiveVideo src={svcContent.sectionVideoUrl} title={svcContent.bannerHeading} />
            </div>
          )}
        </motion.div>
      </section>

      {/* Dynamic Service Sections */}
      <div className="divide-y divide-[#E7E7E7]">
        {skills.map((service, idx) => (
          <section key={service.id} id={service.id} className="py-16 sm:py-20 bg-white overflow-x-clip">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                <Reveal direction="right" className="lg:col-span-5 space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-red-50 text-[#E50914] flex items-center justify-center border border-red-100">
                    {renderServiceIcon(service.icon)}
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                    Service {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">
                    {service.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#626262] leading-relaxed">
                    {service.fullDesc || service.shortDesc}
                  </p>
                  {service.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {service.skills.map((skillTag, tagIdx) => (
                        <span
                          key={tagIdx}
                          className="text-xs font-medium px-2.5 py-1 rounded-md bg-[#F8F9FB] border border-[#E7E7E7] text-[#171717]"
                        >
                          {skillTag}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="pt-2">
                    <button
                      onClick={() => onNavigate('contact', service.title)}
                      className="btn-brand-dark group inline-flex items-center gap-2 bg-[#171717] text-white px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                    >
                      <span>Discuss This Service</span>
                      <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </button>
                  </div>
                </Reveal>

                <Reveal
                  direction="left"
                  delay={0.08}
                  className="lg:col-span-7 bg-[#F8F9FB] border border-[#E7E7E7] rounded-2xl p-6 sm:p-8 hover:border-[#E50914] transition-colors"
                >
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#171717] mb-4">
                    Deliverables &amp; Focus Areas
                  </h3>
                  <div className="space-y-3">
                    {(service.deliverables.length > 0 ? service.deliverables : [service.shortDesc]).map(
                      (item, itemIdx) => (
                        <div key={itemIdx} className="flex items-start gap-3 text-xs sm:text-sm text-[#171717]">
                          <CheckCircleIcon className="w-4 h-4 text-[#E50914] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </div>
                      )
                    )}
                  </div>
                  {isSafeVideoUrl(service.videoUrl) && (
                    <div className="mt-6 pt-5 border-t border-[#E7E7E7]">
                      <ResponsiveVideo src={service.videoUrl} title={service.title} />
                    </div>
                  )}
                </Reveal>
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* Project Workflow */}
      <section className="py-16 sm:py-24 bg-[#F8F9FB] border-b border-[#E7E7E7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
              {svcContent.workflowEyebrow}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171717] mt-1">
              {svcContent.workflowHeading}
            </h2>
            <p className="text-xs sm:text-sm text-[#626262] mt-2">
              {svcContent.workflowSubtitle}
            </p>
          </Reveal>

          <StaggerGrid className="hidden md:grid md:grid-cols-5 gap-3 relative" staggerDelay={0.07}>
            <div className="absolute top-7 left-10 right-10 h-0.5 bg-[#E7E7E7] z-0" />
            {workflowSteps.map((stage, idx) => (
              <StaggerItem key={idx} className="relative z-10">
                <div className="h-full bg-white border border-[#E7E7E7] p-5 rounded-2xl shadow-xs hover:border-[#E50914] hover:-translate-y-1 transition-all duration-200 text-center flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-red-50 border border-red-200 text-[#E50914] text-xs font-mono font-bold flex items-center justify-center mb-3">
                    {stage.step}
                  </div>
                  <h3 className="text-sm font-bold text-[#171717] mb-1">{stage.title}</h3>
                  <p className="text-xs text-[#626262] leading-relaxed">{stage.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <StaggerGrid className="md:hidden space-y-4 relative pl-6 border-l-2 border-[#E7E7E7] ml-3" staggerDelay={0.07}>
            {workflowSteps.map((stage, idx) => (
              <StaggerItem key={idx}>
                <div className="relative bg-white border border-[#E7E7E7] p-4 rounded-xl shadow-xs">
                  <div className="absolute -left-[31px] top-4 w-5 h-5 rounded-full bg-[#E50914] text-white text-[10px] font-bold flex items-center justify-center">
                    {idx + 1}
                  </div>
                  <h3 className="text-sm font-bold text-[#171717]">{stage.title}</h3>
                  <p className="text-xs text-[#626262] mt-1 leading-relaxed">{stage.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20 bg-white">
        <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">
            {svcContent.ctaHeading}
          </h2>
          <p className="text-sm sm:text-base text-[#626262] max-w-xl mx-auto">
            {svcContent.ctaSubtitle}
          </p>
          <div className="pt-2">
            <button
              onClick={() => onNavigate('contact')}
              className="btn-brand-primary group bg-[#E50914] hover:bg-[#C6000D] text-white px-7 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{svcContent.ctaButtonLabel}</span>
              <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </Reveal>
      </section>
    </div>
  );
};
