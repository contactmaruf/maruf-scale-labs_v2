import React from 'react';
import { motion } from 'motion/react';
import { PageRoute } from '../types';
import { ArrowRightIcon } from '../components/Icons';
import { Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { ResponsiveVideo, isSafeVideoUrl } from '../components/ResponsiveVideo';
import { Link } from '../components/Link';
import founderPortraitImg from '../assets/images/firoj-mahmud-maruf.jpg';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

const DEFAULT_FOUNDER_EYEBROW = 'MEET THE FOUNDER';
const DEFAULT_FOUNDER_NAME = 'Firoj Mahmud Maruf';
const DEFAULT_FOUNDER_BIO =
  'Founder, Maruf Scale Labs | AI Automation, Digital Marketing, Web Dev, SaaS & Brand Design that helps businesses scale | B.Sc. in EEE | Rajshahi, Bangladesh';

export const AboutPage: React.FC<AboutPageProps> = () => {
  const { profile, pagesContent } = useSiteData();
  const about = pagesContent.about;

  const founderEyebrow = about.founderEyebrow?.trim() || DEFAULT_FOUNDER_EYEBROW;
  const founderName = about.founderName?.trim() || DEFAULT_FOUNDER_NAME;
  const founderBio = about.founderBio?.trim() || DEFAULT_FOUNDER_BIO;
  const founderImageSrc =
    about.founderImage?.trim() || profile.profileImage?.trim() || founderPortraitImg;
  const founderAlt = `${founderName} - Founder, ${profile.brandName || 'Maruf Scale Labs'}`;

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

      {/* Meet the Founder Spotlight */}
      <section className="py-14 sm:py-20 bg-white border-b border-[#E7E7E7]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="bg-white border border-neutral-200 rounded-2xl shadow-sm p-6 sm:p-10">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-7 sm:gap-10 text-center md:text-left">
              {/* Framed Portrait Container */}
              <div className="aspect-[4/5] w-44 sm:w-56 rounded-2xl overflow-hidden border border-neutral-200 ring-4 ring-neutral-100 shadow-sm bg-[#F8F9FB] shrink-0">
                <img
                  src={founderImageSrc}
                  alt={founderAlt}
                  width={400}
                  height={500}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    if (e.currentTarget.src !== founderPortraitImg) {
                      e.currentTarget.src = founderPortraitImg;
                    }
                  }}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              {/* Founder Identity & Story */}
              <div className="flex-1 min-w-0 space-y-4">
                <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#E50914]">
                  {founderEyebrow}
                </span>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717] tracking-tight">
                  {founderName}
                </h2>

                <div className="w-10 h-0.5 bg-[#E50914] mx-auto md:mx-0" />

                <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed max-w-2xl">
                  {founderBio}
                </p>

                <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
                  <Link
                    to="/about/firoj-mahmud-maruf"
                    className="btn-brand-primary group inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#C6000D] text-white px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Hear from Maruf</span>
                    <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                  <Link
                    to="/contact"
                    className="btn-brand-secondary inline-flex items-center gap-2 bg-[#F8F9FB] border border-neutral-200 hover:border-[#E50914] text-[#171717] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Work With Us</span>
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 sm:py-20 bg-[#F8F9FB] border-b border-[#E7E7E7]">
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
      <section className="py-16 sm:py-24 bg-white border-b border-[#E7E7E7]">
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
                <div className="h-full bg-[#F8F9FB] border border-[#E7E7E7] p-6 rounded-2xl shadow-xs hover:border-[#E50914] hover:-translate-y-1 transition-all duration-200">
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
      <section className="py-16 sm:py-20 bg-[#F8F9FB] border-b border-[#E7E7E7]">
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
      <section className="py-16 sm:py-24 bg-white">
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
