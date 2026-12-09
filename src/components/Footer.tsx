import React, { useState } from 'react';
import { PageRoute } from '../types';
import { CloseIcon } from './Icons';
import { Reveal } from './MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

interface FooterProps {
  onNavigate: (page: PageRoute, optionOrSlug?: string) => void;
}

function isSafeHttpUrl(url?: string): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { profile, skills, customPages, pagesContent } = useSiteData();
  const footerContent = pagesContent.footer;
  const currentYear = new Date().getFullYear();
  const [activeLegalModal, setActiveLegalModal] = useState<'privacy' | 'terms' | null>(null);

  const brandTokens = profile.brandName.trim().split(' ');
  const socialEntries = [
    { label: 'LinkedIn', url: profile.socialLinks.linkedin },
    { label: 'GitHub', url: profile.socialLinks.github },
    { label: 'X', url: profile.socialLinks.twitter },
    { label: 'YouTube', url: profile.socialLinks.youtube },
    { label: 'Instagram', url: profile.socialLinks.instagram },
  ].filter((item) => isSafeHttpUrl(item.url));

  return (
    <footer className="bg-[#171717] text-white pt-16 pb-12 border-t border-[#262626]">
      <Reveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[#2A2A2A]">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 bg-[#E50914] rounded flex items-center justify-center shrink-0">
                <span className="w-2 h-2 bg-white rounded-xs transform rotate-45"></span>
              </div>
              <span className="font-extrabold text-lg tracking-wide text-white uppercase">
                {brandTokens.length === 3 ? (
                  <>
                    {brandTokens[0]} <span className="text-[#E50914]">{brandTokens[1]}</span> {brandTokens[2]}
                  </>
                ) : (
                  profile.brandName
                )}
              </span>
            </div>
            <p className="text-sm text-gray-400 max-w-sm leading-relaxed">
              {profile.subheadline}
            </p>
            {socialEntries.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {socialEntries.map((item) => (
                  <a
                    key={item.label}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-gray-300 hover:text-[#E50914] transition-colors"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Navigation</h4>
            <ul className="space-y-2.5 text-sm text-gray-400">
              <li>
                <button onClick={() => onNavigate('home')} className="hover:text-[#E50914] transition-colors cursor-pointer text-left">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-[#E50914] transition-colors cursor-pointer text-left">
                  About Us
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-[#E50914] transition-colors cursor-pointer text-left">
                  Services
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('portfolio')} className="hover:text-[#E50914] transition-colors cursor-pointer text-left">
                  Portfolio
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('blog')} className="hover:text-[#E50914] transition-colors cursor-pointer text-left">
                  Blog
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="hover:text-[#E50914] transition-colors cursor-pointer text-left">
                  Contact
                </button>
              </li>
              {customPages
                .filter((p) => p.published && p.showInFooter)
                .map((p) => (
                  <li key={p.id}>
                    <button
                      onClick={() => onNavigate('custom', p.slug)}
                      className="hover:text-[#E50914] transition-colors cursor-pointer text-left"
                    >
                      {p.title}
                    </button>
                  </li>
                ))}
            </ul>
          </div>

          {/* Capabilities */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Capabilities</h4>
            <ul className="space-y-2.5 text-sm text-gray-400">
              {skills.slice(0, 5).map((svc) => (
                <li key={svc.id}>
                  <button
                    onClick={() => onNavigate('services')}
                    className="hover:text-[#E50914] transition-colors cursor-pointer text-left"
                  >
                    {svc.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Inquiry */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Direct Contact</h4>
            <div className="space-y-3 text-sm text-gray-400">
              <p>
                Inquiries:
                <span className="text-white block font-mono text-xs mt-0.5 select-all break-all">
                  {profile.email}
                </span>
              </p>
              <p>
                Operating Model:
                <span className="text-white block text-xs mt-0.5">
                  {profile.location}
                </span>
              </p>
              <div className="pt-2">
                <button
                  onClick={() => onNavigate('contact')}
                  className="text-xs uppercase tracking-wider font-bold text-[#E50914] hover:text-white transition-colors cursor-pointer"
                >
                  Start Project Inquiry &rarr;
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <p>&copy; {currentYear} {profile.brandName}. {footerContent.copyrightNote}</p>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <button
              onClick={() => setActiveLegalModal('privacy')}
              className="hover:text-[#E50914] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <span className="text-gray-600">&bull;</span>
            <button
              onClick={() => setActiveLegalModal('terms')}
              className="hover:text-[#E50914] transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <span className="text-gray-600">&bull;</span>
            <button
              onClick={() => onNavigate('admin')}
              className="text-gray-500 hover:text-white transition-colors cursor-pointer"
            >
              Admin Portal
            </button>
          </div>
        </div>
      </Reveal>

      {/* Accessible Legal Policy Modal */}
      {activeLegalModal && (
        <div
          className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveLegalModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white text-[#171717] w-full max-w-xl rounded-2xl p-6 sm:p-8 shadow-2xl border border-[#E7E7E7] animate-scaleIn max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#E7E7E7] mb-4">
              <h3 className="text-lg font-bold text-[#171717]">
                {activeLegalModal === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
              </h3>
              <button
                onClick={() => setActiveLegalModal(null)}
                className="p-1 rounded-lg text-gray-500 hover:text-[#171717] hover:bg-gray-100"
                aria-label="Close dialog"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs sm:text-sm text-[#626262] leading-relaxed">
              {activeLegalModal === 'privacy'
                ? footerContent.privacyParagraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))
                : footerContent.termsParagraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
            </div>
            <div className="mt-6 pt-4 border-t border-[#E7E7E7] flex justify-end">
              <button
                onClick={() => setActiveLegalModal(null)}
                className="btn-brand-dark px-4 py-2 bg-[#171717] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Close Notice
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
