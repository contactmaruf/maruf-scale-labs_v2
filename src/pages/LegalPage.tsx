import React from 'react';
import { motion } from 'motion/react';
import { PageRoute } from '../types';
import { useSiteData } from '../context/SiteDataContext';
import { Reveal } from '../components/MotionPrimitives';
import { ArrowRightIcon } from '../components/Icons';

export type LegalPageType = 'privacy-policy' | 'terms-of-service' | 'refund-policy';

interface LegalPageProps {
  type: LegalPageType;
  onNavigate: (page: PageRoute) => void;
}

interface ParsedSection {
  heading?: string;
  paragraphs: string[];
}

function parseLegalSections(rawParagraphs: string[]): ParsedSection[] {
  return rawParagraphs
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines.length >= 2) {
        return {
          heading: lines[0],
          paragraphs: lines.slice(1),
        };
      }
      return {
        paragraphs: [block],
      };
    });
}

const LEGAL_META: Record<
  LegalPageType,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
  }
> = {
  'privacy-policy': {
    eyebrow: 'Legal & Data Protection',
    title: 'Privacy Policy',
    subtitle:
      'How Maruf Scale Labs collects, safeguards, and handles project inquiry data and client confidentiality.',
  },
  'terms-of-service': {
    eyebrow: 'Legal & Engagements',
    title: 'Terms of Service',
    subtitle:
      'Service terms, intellectual property rights, client responsibilities, and engagement principles governing work with Maruf Scale Labs.',
  },
  'refund-policy': {
    eyebrow: 'Billing & Cancellations',
    title: 'Refund Policy',
    subtitle:
      'Clear guidelines covering initial project deposits, milestone payments, monthly retainers, and refund processing.',
  },
};

const POLICY_TABS: { type: LegalPageType; label: string }[] = [
  { type: 'privacy-policy', label: 'Privacy Policy' },
  { type: 'terms-of-service', label: 'Terms of Service' },
  { type: 'refund-policy', label: 'Refund Policy' },
];

export const LegalPage: React.FC<LegalPageProps> = ({ type, onNavigate }) => {
  const { profile, pagesContent } = useSiteData();
  const footerContent = pagesContent.footer;
  const meta = LEGAL_META[type];

  const rawBlocks =
    type === 'privacy-policy'
      ? footerContent.privacyParagraphs
      : type === 'terms-of-service'
      ? footerContent.termsParagraphs
      : footerContent.refundParagraphs;

  const sections = parseLegalSections(rawBlocks);

  return (
    <div className="bg-white">
      {/* Editorial Header Banner */}
      <section className="py-16 sm:py-24 bg-[#F8F9FB] border-b border-[#E7E7E7]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4"
        >
          <span className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
            {meta.eyebrow}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#171717] tracking-tight text-balance">
            {meta.title}
          </h1>
          <p className="text-base sm:text-lg text-[#626262] leading-relaxed pt-1 max-w-2xl mx-auto">
            {meta.subtitle}
          </p>

          {/* Clean Document Switcher Links */}
          <nav
            aria-label="Legal documents"
            className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm font-semibold border-t border-[#E7E7E7] max-w-xl mx-auto"
          >
            {POLICY_TABS.map((tab) => {
              const active = tab.type === type;
              return (
                <button
                  key={tab.type}
                  onClick={() => onNavigate(tab.type)}
                  className={`pb-1 transition-colors cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#E50914] border-[#E50914]'
                      : 'text-[#626262] border-transparent hover:text-[#171717]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </motion.div>
      </section>

      {/* Main Policy Content */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="pb-8 mb-10 border-b border-[#E7E7E7] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#626262]">
            <span>
              Entity: <strong className="text-[#171717] font-semibold">{profile.brandName}</strong>
            </span>
            <span>
              Policy Contact:{' '}
              <a
                href={`mailto:${profile.email}`}
                className="font-mono text-[#171717] hover:text-[#E50914] transition-colors"
              >
                {profile.email}
              </a>
            </span>
          </div>

          <div className="space-y-10">
            {sections.map((sec, idx) => (
              <Reveal key={idx}>
                <article className="pb-8 border-b border-[#E7E7E7] last:border-b-0 last:pb-0 space-y-3">
                  {sec.heading && (
                    <h2 className="text-lg sm:text-xl font-bold text-[#171717] tracking-tight">
                      {sec.heading}
                    </h2>
                  )}
                  <div className="space-y-3 text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
                    {sec.paragraphs.map((p, pIdx) => (
                      <p key={pIdx}>{p}</p>
                    ))}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          {/* Bottom Contact Callout */}
          <Reveal className="mt-14 pt-10 border-t border-[#E7E7E7] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#171717]">
                Questions About This Policy?
              </h3>
              <p className="text-sm text-[#626262]">
                Reach our team directly at{' '}
                <span className="font-mono text-[#171717]">{profile.email}</span> or send an inquiry.
              </p>
            </div>
            <button
              onClick={() => onNavigate('contact')}
              className="btn-brand-primary inline-flex items-center justify-center gap-2 bg-[#E50914] hover:bg-[#C6000D] text-white px-5 py-3 rounded-xl text-sm font-bold cursor-pointer shrink-0"
            >
              <span>Contact Our Team</span>
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </Reveal>
        </div>
      </section>
    </div>
  );
};
