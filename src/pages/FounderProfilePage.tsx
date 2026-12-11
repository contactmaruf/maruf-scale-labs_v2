import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, GraduationCap, Mail, MapPin, Phone } from 'lucide-react';
import { PageRoute } from '../types';
import { ArrowRightIcon } from '../components/Icons';
import { Link } from '../components/Link';
import { Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { DEFAULT_PAGES_CONTENT } from '../data/defaultPagesContent';
import founderPortraitImg from '../assets/images/firoj-mahmud-maruf.jpg';

interface FounderProfilePageProps {
  onNavigate: (page: PageRoute) => void;
}

function isSafeHttpUrl(url?: string): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function buildWhatsAppHref(explicitUrl?: string, phone?: string): string {
  if (isSafeHttpUrl(explicitUrl)) return explicitUrl.trim();
  const digits = String(phone || '').replace(/[^\d]/g, '');
  return digits.length >= 7 ? `https://wa.me/${digits}` : '';
}

function buildTelHref(phone?: string): string {
  const cleaned = String(phone || '').replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : '';
}

const LinkedInIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

const FacebookIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M13.5 22v-8.2h2.76l.41-3.2H13.5V8.55c0-.93.26-1.56 1.59-1.56h1.7V4.13c-.29-.04-1.31-.13-2.49-.13-2.46 0-4.15 1.5-4.15 4.26v2.34H7.37v3.2h2.78V22h3.35z" />
  </svg>
);

const GitHubIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21.5c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
  </svg>
);

const YouTubeIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.55A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.87.55 9.38.55 9.38.55s7.5 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
  </svg>
);

const XTwitterIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm5.82 14.08c-.25.7-1.44 1.33-2 1.41-.51.07-1.15.1-1.86-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.38.79-.38.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.84 2.06.91 2.21.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.01 2.1 1.33 2.4 1.48.3.15.48.12.66-.07.17-.2.76-.89.96-1.19.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.34.07.13.07.72-.18 1.42z" />
  </svg>
);

export const FounderProfilePage: React.FC<FounderProfilePageProps> = () => {
  const { profile, pagesContent } = useSiteData();
  const about = pagesContent.about;
  const defaults = DEFAULT_PAGES_CONTENT.about.founderProfile!;
  const fp = about.founderProfile || defaults;

  const founderName = about.founderName?.trim() || 'Firoj Mahmud Maruf';
  const roleTitle = fp.roleTitle?.trim() || defaults.roleTitle;
  const education = fp.education?.trim() || defaults.education;
  const location = fp.location?.trim() || defaults.location;
  const phone = fp.phone?.trim() || profile.phone?.trim() || defaults.phone;
  const email = fp.email?.trim() || profile.email?.trim() || defaults.email;
  const founderImageSrc =
    about.founderImage?.trim() || profile.profileImage?.trim() || founderPortraitImg;
  const founderAlt = `${founderName} - ${roleTitle}`;

  const whatsappHref = buildWhatsAppHref(fp.whatsappUrl, phone);
  const telHref = buildTelHref(phone);
  const facebookUrl = fp.facebookUrl?.trim() || profile.socialLinks.facebook?.trim() || '';

  const socialItems = [
    {
      label: 'LinkedIn',
      href: profile.socialLinks.linkedin,
      icon: <LinkedInIcon />,
    },
    {
      label: 'Facebook',
      href: facebookUrl,
      icon: <FacebookIcon />,
    },
    {
      label: 'GitHub',
      href: profile.socialLinks.github,
      icon: <GitHubIcon />,
    },
    {
      label: 'YouTube',
      href: profile.socialLinks.youtube,
      icon: <YouTubeIcon />,
    },
    {
      label: 'X / Twitter',
      href: profile.socialLinks.twitter,
      icon: <XTwitterIcon />,
    },
    {
      label: 'WhatsApp',
      href: whatsappHref,
      icon: <WhatsAppIcon />,
    },
  ].filter((item) => isSafeHttpUrl(item.href));

  const introEyebrow = fp.introEyebrow?.trim() || defaults.introEyebrow;
  const introHeading = fp.introHeading?.trim() || defaults.introHeading;
  const introParagraphs =
    fp.introParagraphs?.length > 0 ? fp.introParagraphs : defaults.introParagraphs;

  const skillCategories =
    fp.skillCategories?.length > 0 ? fp.skillCategories : defaults.skillCategories;

  const storyEyebrow = fp.storyEyebrow?.trim() || defaults.storyEyebrow;
  const storyHeading = fp.storyHeading?.trim() || defaults.storyHeading;
  const storyParagraphs =
    fp.storyParagraphs?.length > 0 ? fp.storyParagraphs : defaults.storyParagraphs;

  const ctaHeading = fp.ctaHeading?.trim() || defaults.ctaHeading;
  const ctaSubtitle = fp.ctaSubtitle?.trim() || defaults.ctaSubtitle;

  return (
    <div className="bg-white">
      {/* Section A: Hero Profile Card */}
      <section className="py-10 sm:py-16 bg-[#F8F9FB] border-b border-[#E7E7E7]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#626262]">
            <Link
              to="/about"
              className="inline-flex items-center gap-1.5 font-semibold text-[#171717] hover:text-[#E50914] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>About {profile.brandName}</span>
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#626262] truncate">{founderName}</span>
          </nav>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="bg-white border border-neutral-200 rounded-2xl shadow-sm p-6 sm:p-10"
          >
            <div className="flex flex-col md:flex-row items-center md:items-start gap-8 sm:gap-10">
              {/* Portrait Container */}
              <div className="aspect-[4/5] w-48 sm:w-60 rounded-2xl overflow-hidden border border-neutral-200 ring-4 ring-neutral-100 shadow-sm bg-[#F8F9FB] shrink-0">
                <img
                  src={founderImageSrc}
                  alt={founderAlt}
                  width={480}
                  height={600}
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

              {/* Identity, Education, Direct Contact & Social Icons */}
              <div className="flex-1 min-w-0 text-center md:text-left space-y-5">
                <div className="space-y-2">
                  <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#E50914]">
                    {roleTitle}
                  </span>
                  <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#171717] tracking-tight leading-tight text-balance">
                    {founderName}
                  </h1>
                </div>

                {/* Education & Location */}
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-2 text-sm text-[#4A4A4A]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#171717]">
                    <GraduationCap className="w-4 h-4 text-[#E50914] shrink-0" />
                    <span>{education}</span>
                  </span>
                  <span aria-hidden="true" className="hidden sm:inline text-neutral-300">
                    |
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#E50914] shrink-0" />
                    <span>{location}</span>
                  </span>
                </div>

                {/* Short Founder Summary */}
                {about.founderBio && (
                  <p className="text-sm sm:text-base text-[#626262] leading-relaxed max-w-2xl">
                    {about.founderBio}
                  </p>
                )}

                {/* Direct Contact Links */}
                <div className="pt-1 flex flex-wrap items-center justify-center md:justify-start gap-3">
                  {telHref && (
                    <a
                      href={telHref}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E7E7E7] bg-[#F8F9FB] hover:border-[#E50914] text-xs sm:text-sm font-semibold text-[#171717] transition-colors"
                    >
                      <Phone className="w-4 h-4 text-[#E50914] shrink-0" />
                      <span className="font-mono tabular-nums">{phone}</span>
                    </a>
                  )}
                  {email && (
                    <a
                      href={`mailto:${email}`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E7E7E7] bg-[#F8F9FB] hover:border-[#E50914] text-xs sm:text-sm font-semibold text-[#171717] transition-colors"
                    >
                      <Mail className="w-4 h-4 text-[#E50914] shrink-0" />
                      <span className="break-all">{email}</span>
                    </a>
                  )}
                </div>

                {/* Social Media Icons Row */}
                {socialItems.length > 0 && (
                  <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                    {socialItems.map((item) => (
                      <a
                        key={item.label}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={item.label}
                        title={item.label}
                        className="w-10 h-10 rounded-xl border border-neutral-200 bg-white text-[#171717] hover:border-[#E50914] hover:text-[#E50914] hover:-translate-y-0.5 transition-all duration-150 flex items-center justify-center shadow-2xs"
                      >
                        {item.icon}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section B: About Me & Multi-Disciplinary Expertise */}
      <section className="py-16 sm:py-20 bg-white border-b border-[#E7E7E7]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <Reveal className="space-y-5 max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
              {introEyebrow}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171717] tracking-tight text-balance">
              {introHeading}
            </h2>
            <div className="w-12 h-0.5 bg-[#E50914]" />
            <div className="space-y-4 text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
              {introParagraphs.map((para, index) => (
                <p key={index}>{para}</p>
              ))}
            </div>
          </Reveal>

          {/* Categorized Skill Cards */}
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {skillCategories.map((category, idx) => {
              const isLastOdd =
                skillCategories.length % 2 === 1 && idx === skillCategories.length - 1;
              return (
                <StaggerItem
                  key={category.id || idx}
                  className={isLastOdd ? 'md:col-span-2' : undefined}
                >
                  <div className="h-full p-6 sm:p-7 rounded-2xl bg-white border border-[#E7E7E7] hover:border-[#E50914] transition-colors flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <div className="flex items-baseline gap-2.5">
                        <span className="text-xs font-mono font-bold text-[#E50914] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <h3 className="text-lg sm:text-xl font-bold text-[#171717] tracking-tight">
                          {category.title}
                        </h3>
                      </div>

                      {category.summary && (
                        <p className="text-sm text-[#626262] leading-relaxed">
                          {category.summary}
                        </p>
                      )}
                    </div>

                    {category.items.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-[#F0F0F0]">
                        {category.items.map((skill, sIdx) => (
                          <span
                            key={sIdx}
                            className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[#F8F9FB] border border-[#E7E7E7] text-xs font-semibold text-[#171717]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* Section C: Why I Started Maruf Scale Labs */}
      <section className="py-16 sm:py-20 bg-[#F8F9FB] border-b border-[#E7E7E7]">
        <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-[#E7E7E7] rounded-2xl p-7 sm:p-12 space-y-6">
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
                {storyEyebrow}
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#171717] tracking-tight text-balance">
                {storyHeading}
              </h2>
              <div className="w-12 h-0.5 bg-[#E50914]" />
            </div>

            <div className="space-y-5 text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
              {storyParagraphs.map((para, index) => (
                <p key={index}>{para}</p>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* Closing CTA Banner */}
      <section className="py-16 sm:py-20 bg-[#171717] text-white">
        <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-balance">
            {ctaHeading}
          </h2>
          <p className="text-sm sm:text-base text-gray-300 max-w-2xl mx-auto leading-relaxed">
            {ctaSubtitle}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/contact"
              className="btn-brand-primary group inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#C6000D] text-white px-7 py-3.5 rounded-xl text-sm sm:text-base font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Start a Conversation</span>
              <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white px-7 py-3.5 rounded-xl text-sm sm:text-base font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Explore Services</span>
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
};
