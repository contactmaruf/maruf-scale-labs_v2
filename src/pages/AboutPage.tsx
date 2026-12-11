import React from 'react';
import { motion } from 'motion/react';
import { PageRoute } from '../types';
import { ArrowRightIcon } from '../components/Icons';
import { Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { ResponsiveVideo, isSafeVideoUrl } from '../components/ResponsiveVideo';
import { Link } from '../components/Link';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const { profile, pagesContent } = useSiteData();
  const about = pagesContent.about;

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
          {profile.profileImage && (
            <div className="flex justify-center pb-2">
              <img
                src={profile.profileImage}
                alt={profile.name || profile.brandName}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-white shadow-md"
              />
            </div>
          )}
          <span className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
            {about.bannerEyebrow}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#171717] tracking-tight text-balance">
            {about.bannerHeading}
          </h1>
          <p className="text-base sm:text-lg text-[#626262] leading-relaxed pt-2 max-w-2xl mx-auto">
            {profile.bio}
          </p>
        </motion.div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 sm:py-20 bg-white border-b border-[#E7E7E7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            {/* Mission */}
            <StaggerItem>
              <div className="h-full p-8 sm:p-10 rounded-2xl bg-white border border-[#E7E7E7] shadow-xs hover:border-[#E50914] hover:-translate-y-1 transition-all duration-200">
                <div className="w-10 h-10 rounded-lg bg-red-50 text-[#E50914] flex items-center justify-center font-bold text-sm mb-6 border border-red-100">
                  01
                </div>
                <h2 className="text-2xl font-bold text-[#171717] mb-4">Our Mission</h2>
                <blockquote className="text-[#626262] text-base leading-relaxed italic border-l-2 border-[#E50914] pl-4">
                  “{profile.mission}”
                </blockquote>
              </div>
            </StaggerItem>

            {/* Vision */}
            <StaggerItem>
              <div className="h-full p-8 sm:p-10 rounded-2xl bg-white border border-[#E7E7E7] shadow-xs hover:border-[#E50914] hover:-translate-y-1 transition-all duration-200">
                <div className="w-10 h-10 rounded-lg bg-red-50 text-[#E50914] flex items-center justify-center font-bold text-sm mb-6 border border-red-100">
                  02
                </div>
                <h2 className="text-2xl font-bold text-[#171717] mb-4">Our Vision</h2>
                <blockquote className="text-[#626262] text-base leading-relaxed italic border-l-2 border-[#E50914] pl-4">
                  “{profile.vision}”
                </blockquote>
              </div>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 sm:py-24 bg-[#F8F9FB] border-b border-[#E7E7E7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
              {about.valuesEyebrow}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171717] mt-1 tracking-tight">
              {about.valuesHeading}
            </h2>
            <p className="text-sm text-[#626262] mt-2">
              {about.valuesSubtitle}
            </p>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6" staggerDelay={0.07}>
            {about.valuesItems.map((val, idx) => (
              <StaggerItem key={idx}>
                <div className="h-full bg-white border border-[#E7E7E7] p-6 rounded-2xl shadow-xs hover:border-[#E50914] hover:-translate-y-1 transition-all duration-200">
                  <span className="text-xs font-mono font-bold text-[#E50914]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="text-base font-bold text-[#171717] mt-2 mb-2">{val.title}</h3>
                  <p className="text-xs sm:text-sm text-[#626262] leading-relaxed">
                    {val.desc}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Our Approach */}
      <section className="py-16 sm:py-20 bg-white border-b border-[#E7E7E7]">
        <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
            {about.approachEyebrow}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171717] tracking-tight">
            {about.approachHeading}
          </h2>
          <div className="space-y-4 text-sm sm:text-base text-[#626262] leading-relaxed">
            {about.approachParagraphs.map((paragraph, pIdx) => (
              <p key={pIdx}>{paragraph}</p>
            ))}
          </div>
          {isSafeVideoUrl(about.sectionVideoUrl) && (
            <div className="pt-4">
              <ResponsiveVideo src={about.sectionVideoUrl} title={about.approachHeading} />
            </div>
          )}
        </Reveal>
      </section>

      {/* Closing CTA */}
      <section className="py-16 sm:py-24 bg-[#F8F9FB]">
        <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#171717]">
            {about.ctaHeading}
          </h2>
          <p className="text-sm sm:text-base text-[#626262] max-w-lg mx-auto">
            {about.ctaSubtitle}
          </p>
          <div className="pt-2">
            <Link
              to="/contact"
              className="btn-brand-primary group bg-[#E50914] hover:bg-[#C6000D] text-white px-8 py-3.5 rounded-xl font-bold text-base shadow-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{about.ctaButtonLabel}</span>
              <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
};
