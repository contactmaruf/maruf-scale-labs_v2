import React from 'react';
import { PageRoute } from '../types';
import { Reveal } from './MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { getServiceSlug } from '../utils/serviceSlug';
import { Link } from './Link';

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

  const brandTokens = profile.brandName.trim().split(' ');
  const socialEntries = [
    { label: 'LinkedIn', url: profile.socialLinks.linkedin },
    { label: 'Facebook', url: profile.socialLinks.facebook },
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
                <Link to="/" className="hover:text-[#E50914] transition-colors cursor-pointer text-left inline-block">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#E50914] transition-colors cursor-pointer text-left inline-block">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#E50914] transition-colors cursor-pointer text-left inline-block">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/portfolio" className="hover:text-[#E50914] transition-colors cursor-pointer text-left inline-block">
                  Portfolio
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-[#E50914] transition-colors cursor-pointer text-left inline-block">
                  Blog
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#E50914] transition-colors cursor-pointer text-left inline-block">
                  Contact
                </Link>
              </li>
              {customPages
                .filter((p) => p.published && (p.showInFooter || !p.showInNav))
                .map((p) => (
                  <li key={p.id}>
                    <Link
                      to={`/${p.slug}`}
                      className="hover:text-[#E50914] transition-colors cursor-pointer text-left inline-block"
                    >
                      {p.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>

          {/* Capabilities */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Capabilities</h4>
            <ul className="space-y-2.5 text-sm text-gray-400">
              {skills.map((svc) => (
                <li key={svc.id}>
                  <Link
                    to={`/services/${getServiceSlug(svc)}`}
                    className="hover:text-[#E50914] transition-colors cursor-pointer text-left inline-block"
                  >
                    {svc.title}
                  </Link>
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
                Location:
                <span className="text-white block text-xs mt-0.5">
                  {profile.location}
                </span>
              </p>
              <div className="pt-2">
                <Link
                  to="/contact"
                  className="text-xs uppercase tracking-wider font-bold text-[#E50914] hover:text-white transition-colors cursor-pointer inline-block"
                >
                  Start Project Inquiry &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <p>&copy; {currentYear} {profile.brandName}. {footerContent.copyrightNote}</p>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <Link
              to="/privacy-policy"
              className="hover:text-[#E50914] transition-colors cursor-pointer"
            >
              Privacy Policy
            </Link>
            <span className="text-gray-600">&bull;</span>
            <Link
              to="/terms-of-service"
              className="hover:text-[#E50914] transition-colors cursor-pointer"
            >
              Terms of Service
            </Link>
            <span className="text-gray-600">&bull;</span>
            <Link
              to="/refund-policy"
              className="hover:text-[#E50914] transition-colors cursor-pointer"
            >
              Refund Policy
            </Link>
          </div>
        </div>
      </Reveal>
    </footer>
  );
};
