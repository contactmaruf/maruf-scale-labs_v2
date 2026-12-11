import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { PageRoute, ServiceIconKey, SkillServiceItem } from '../types';
import {
  SparklesIcon,
  TrendingUpIcon,
  VideoIcon,
  CodeIcon,
  LayersIcon,
  SaasIcon,
  PaletteIcon,
  CheckCircleIcon,
  ArrowRightIcon,
} from '../components/Icons';
import { Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { ResponsiveVideo, isSafeVideoUrl } from '../components/ResponsiveVideo';
import { getServiceSlug } from '../utils/serviceSlug';
import { getServiceSubPageDetail, ServiceOfferingItem } from '../data/servicePageDetails';
import { ServiceOrderModal } from '../components/ServiceOrderModal';
import { Link } from '../components/Link';
import { ServiceImage } from '../components/ServiceImage';
import {
  getLocalStudioFallbackOfferingImage,
  getLocalStudioFallbackServiceImage,
  resolveOfferingImage,
  resolveServiceImage,
} from '../utils/serviceImages';

interface ServicesPageProps {
  onNavigate: (page: PageRoute, optionOrSlug?: string) => void;
  activeSlug?: string | null;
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

export const ServicesPage: React.FC<ServicesPageProps> = ({ onNavigate, activeSlug }) => {
  const { skills, pagesContent } = useSiteData();
  const [activeOrderOffering, setActiveOrderOffering] = useState<ServiceOfferingItem | null>(null);
  const svcContent = pagesContent.services;
  const workflowSteps = svcContent.workflowSteps;

  const selectedService: SkillServiceItem | undefined = activeSlug
    ? skills.find((s) => getServiceSlug(s) === activeSlug || s.id === activeSlug)
    : undefined;

  // Handle unknown /services/<invalid-slug> gracefully
  if (activeSlug && !selectedService) {
    return (
      <div className="bg-white py-24 sm:py-32">
        <div className="max-w-xl mx-auto px-4 text-center space-y-5">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
            Service Not Found
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#171717]">
            Service Page Unavailable
          </h1>
          <p className="text-sm text-[#626262] leading-relaxed">
            The service &ldquo;/services/{activeSlug}&rdquo; could not be found. Browse our full
            service catalog to select an active capability.
          </p>
          <div className="pt-2">
            <Link
              to="/services"
              className="btn-brand-primary inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#C6000D] text-white px-6 py-3 rounded-xl text-sm font-bold cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>View All Services</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // --- DEDICATED SERVICE SUB-PAGE (/services/:slug) ---
  if (selectedService) {
    const selectedIndex = skills.findIndex((s) => s.id === selectedService.id);
    const detail = getServiceSubPageDetail(selectedService, pagesContent.serviceDetails);
    const otherServices = skills.filter((s) => s.id !== selectedService.id);

    return (
      <div className="bg-white">
        {/* Sub-Page Header */}
        <section className="py-12 sm:py-20 bg-[#F8F9FB] border-b border-[#E7E7E7]">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6"
          >
            {/* Breadcrumb Back Navigation */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-[#626262]">
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 hover:text-[#E50914] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Services</span>
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-[#171717] truncate">{selectedService.title}</span>
            </nav>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white text-[#E50914] flex items-center justify-center border border-[#E7E7E7] shadow-xs shrink-0">
                {renderServiceIcon(selectedService.icon)}
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#626262]">
                <span className="font-mono text-[#E50914]">
                  {String(selectedIndex + 1).padStart(2, '0')}
                </span>
                <span aria-hidden="true">&middot;</span>
                <span>{detail.eyebrow}</span>
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="text-3xl sm:text-5xl font-extrabold text-[#171717] tracking-tight text-balance">
                {selectedService.title}
              </h1>
              <p className="text-base sm:text-lg text-[#626262] leading-relaxed max-w-3xl">
                {selectedService.fullDesc || selectedService.shortDesc}
              </p>
              {selectedService.skills.length > 0 && (
                <p className="text-xs sm:text-sm font-medium text-[#626262]">
                  {selectedService.skills.join(' · ')}
                </p>
              )}
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <Link
                to="/contact"
                contactService={selectedService.title}
                className="btn-brand-primary group bg-[#E50914] hover:bg-[#C6000D] text-white px-6 py-3.5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Start a {selectedService.title} Project</span>
                <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                to="/services"
                className="btn-brand-secondary bg-white text-[#171717] border border-[#E7E7E7] px-6 py-3.5 rounded-xl text-sm font-bold inline-flex items-center justify-center cursor-pointer"
              >
                Explore All Services
              </Link>
            </div>

            {isSafeVideoUrl(selectedService.videoUrl) && (
              <div className="pt-4">
                <ResponsiveVideo src={selectedService.videoUrl} title={selectedService.title} />
              </div>
            )}
          </motion.div>
        </section>

        {/* Specialized Service Packages & Pricing (e.g. AI Solutions & Automation) */}
        {detail.offerings && detail.offerings.length > 0 && (
          <section className="py-16 sm:py-20 bg-white border-b border-[#E7E7E7]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <Reveal className="max-w-2xl mb-10 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                  Services &amp; Pricing Guide
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717] tracking-tight text-balance">
                  Available {selectedService.title} Packages
                </h2>
                <p className="text-sm sm:text-base text-[#626262] leading-relaxed">
                  Choose a service below to submit your target budget and brief directly, or request a tailored custom quote.
                </p>
              </Reveal>

              <div
                className={`grid grid-cols-1 md:grid-cols-2 ${
                  detail.offerings.length === 3 ? 'lg:grid-cols-3' : ''
                } gap-6`}
              >
                {detail.offerings.map((offering, idx) => (
                  <Reveal
                    key={offering.id}
                    delay={idx * 0.05}
                    className={`group h-full bg-[#F8F9FB] border border-[#E7E7E7] hover:border-[#E50914] transition-colors rounded-2xl overflow-hidden flex flex-col ${
                      detail.offerings?.length === 5 && idx === 4 ? 'md:col-span-2' : ''
                    }`}
                  >
                    <div className="h-44 sm:h-48 w-full shrink-0 border-b border-[#E7E7E7] overflow-hidden bg-[#171717]/5">
                      <ServiceImage
                        src={resolveOfferingImage(offering, selectedService)}
                        fallbackSrc={getLocalStudioFallbackOfferingImage(offering, selectedService)}
                        alt={offering.imageAlt || `${offering.title} service preview`}
                        width={900}
                        height={506}
                        className="w-full h-full"
                        imgClassName="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                          <span className="font-mono font-bold text-[#626262] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="font-mono font-bold text-[#E50914] tabular-nums">
                            {offering.priceRange}
                          </span>
                        </div>
                        <h3 className="text-lg sm:text-xl font-extrabold text-[#171717] leading-snug">
                          {offering.title}
                        </h3>
                        <p className="text-sm text-[#4A4A4A] leading-relaxed">
                          {offering.briefDesc}
                        </p>

                        {offering.includedServices && offering.includedServices.length > 0 && (
                          <div className="pt-3 border-t border-[#E7E7E7]/80 space-y-2">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-[#626262]">
                              Included Deliverables
                            </div>
                            <ul className="space-y-1.5">
                              {offering.includedServices.map((item, sIdx) => (
                                <li
                                  key={sIdx}
                                  className="flex items-start gap-2 text-xs text-[#171717] leading-snug"
                                >
                                  <CheckCircleIcon className="w-3.5 h-3.5 text-[#E50914] shrink-0 mt-0.5" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {offering.priceNote && (
                          <div className="mt-3 rounded-xl bg-red-50/75 border border-[#E50914]/30 px-3.5 py-2.5 text-xs font-semibold text-[#171717] leading-relaxed">
                            <span className="text-[#E50914] font-bold">Pricing Note: </span>
                            <span>{offering.priceNote.replace(/^Note:\s*/i, '')}</span>
                          </div>
                        )}
                      </div>

                      <div
                        className={`pt-5 border-t border-[#E7E7E7] flex flex-col ${
                          detail.offerings?.length === 3
                            ? 'sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-stretch'
                            : 'sm:flex-row items-stretch sm:items-center'
                        } gap-3`}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveOrderOffering(offering)}
                          className="btn-brand-primary flex-1 bg-[#E50914] hover:bg-[#C6000D] text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer min-h-[42px] whitespace-nowrap"
                        >
                          <span>Let&apos;s Do It</span>
                          <ArrowRightIcon className="w-4 h-4 shrink-0" />
                        </button>
                        <Link
                          to="/contact"
                          contactService={`${selectedService.title} — ${offering.title}`}
                          className="btn-brand-secondary flex-1 bg-white border border-[#E7E7E7] hover:border-[#E50914] text-[#171717] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center cursor-pointer min-h-[42px] whitespace-nowrap"
                        >
                          <span>Request Custom Quote</span>
                        </Link>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Overview & Deliverables Split */}
        <section className="py-16 sm:py-20 bg-white border-b border-[#E7E7E7]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left Column: Narrative + Ideal Fit */}
              <Reveal direction="right" className="lg:col-span-6 space-y-8">
                <div className="space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                    Strategic Approach
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717] tracking-tight text-balance">
                    {detail.overviewHeading}
                  </h2>
                  <div className="space-y-4 text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
                    {detail.overviewParagraphs.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-[#E7E7E7] space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#171717]">
                    Ideal Fit For
                  </h3>
                  <ul className="space-y-2.5">
                    {detail.idealFor.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-[#626262]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E50914] mt-2 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6 border-t border-[#E7E7E7] space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#171717]">
                    Expected Outcomes
                  </h3>
                  <ul className="space-y-2.5">
                    {detail.outcomes.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-[#171717]">
                        <CheckCircleIcon className="w-4 h-4 text-[#E50914] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>

              {/* Right Column: Deliverables Panel */}
              <Reveal
                direction="left"
                delay={0.08}
                className="lg:col-span-6 bg-[#F8F9FB] border border-[#E7E7E7] rounded-2xl p-6 sm:p-8 space-y-6"
              >
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                    Included Capabilities
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-[#171717] mt-1">
                    Core Deliverables
                  </h3>
                </div>

                <div className="space-y-3.5">
                  {(selectedService.deliverables.length > 0
                    ? selectedService.deliverables
                    : [selectedService.shortDesc]
                  ).map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 pb-3.5 border-b border-[#E7E7E7] last:border-b-0 last:pb-0 text-sm text-[#171717]"
                    >
                      <span className="font-mono text-xs font-bold text-[#E50914] mt-0.5 shrink-0 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="leading-relaxed">{item}</span>
                    </div>
                  ))}
                </div>

                {selectedService.skills.length > 0 && (
                  <div className="pt-4 border-t border-[#E7E7E7]">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#626262] mb-2.5">
                      Primary Focus &amp; Tooling
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedService.skills.map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white border border-[#E7E7E7] text-[#171717]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </Reveal>
            </div>
          </div>
        </section>

        {/* Service Execution Phases */}
        <section className="py-16 sm:py-20 bg-[#F8F9FB] border-b border-[#E7E7E7]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl mb-10">
              <span className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                Delivery Roadmap
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717] mt-1">
                How We Execute {selectedService.title}
              </h2>
            </Reveal>

            <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {detail.processSteps.map((stepItem, idx) => (
                <StaggerItem key={idx}>
                  <div className="h-full bg-white border border-[#E7E7E7] rounded-2xl p-6 sm:p-7 space-y-3">
                    <span className="text-xs font-mono font-bold text-[#E50914] tabular-nums">
                      Phase {stepItem.step}
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-[#171717]">
                      {stepItem.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#626262] leading-relaxed">
                      {stepItem.desc}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </section>

        {/* Service FAQs */}
        <section className="py-16 sm:py-20 bg-white border-b border-[#E7E7E7]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="mb-10">
              <span className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                Common Questions
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717] mt-1">
                {selectedService.title} FAQs
              </h2>
            </Reveal>

            <div className="divide-y divide-[#E7E7E7] border-y border-[#E7E7E7]">
              {detail.faqs.map((faq, idx) => (
                <Reveal key={idx} className="py-6 space-y-2">
                  <h3 className="text-base font-bold text-[#171717]">{faq.question}</h3>
                  <p className="text-sm text-[#626262] leading-relaxed">{faq.answer}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Explore Other Services */}
        {otherServices.length > 0 && (
          <section className="py-14 sm:py-16 bg-[#F8F9FB] border-b border-[#E7E7E7]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#171717]">
                  Other Services We Offer
                </h2>
                <Link
                  to="/services"
                  className="text-xs font-bold text-[#E50914] hover:text-[#C6000D] inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>View full catalog</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {otherServices.map((other) => (
                  <Link
                    key={other.id}
                    to={`/services/${getServiceSlug(other)}`}
                    className="group text-left bg-white border border-[#E7E7E7] hover:border-[#E50914] rounded-xl p-5 transition-all duration-200 cursor-pointer flex items-start gap-3.5"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#F8F9FB] border border-[#E7E7E7] text-[#171717] group-hover:bg-[#E50914] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      {renderServiceIcon(other.icon, 'w-5 h-5')}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-[#171717] group-hover:text-[#E50914] transition-colors">
                        {other.title}
                      </div>
                      <p className="text-xs text-[#626262] mt-1 line-clamp-2">{other.shortDesc}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Bottom CTA */}
        <section className="py-16 sm:py-20 bg-[#171717] text-white">
          <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
              Ready To Begin
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Scope Your {selectedService.title} Project
            </h2>
            <p className="text-sm sm:text-base text-gray-300 max-w-xl mx-auto">
              Tell us about your objectives and timeline. We&apos;ll respond with a practical roadmap
              and clear milestone proposal.
            </p>
            <div className="pt-2">
              <Link
                to="/contact"
                contactService={selectedService.title}
                className="btn-brand-primary group bg-[#E50914] hover:bg-[#C6000D] text-white px-7 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Request {selectedService.title} Proposal</span>
                <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </section>

        <ServiceOrderModal
          offering={activeOrderOffering}
          parentServiceTitle={selectedService.title}
          onClose={() => setActiveOrderOffering(null)}
        />
      </div>
    );
  }

  // --- SERVICES CATALOG OVERVIEW (/services) ---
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

          {/* Direct Sub-Page Switcher */}
          {skills.length > 0 && (
            <div className="pt-4 flex flex-wrap items-center justify-center gap-2 max-w-3xl mx-auto">
              {skills.map((service) => (
                <Link
                  key={service.id}
                  to={`/services/${getServiceSlug(service)}`}
                  className="px-3.5 py-2 rounded-lg bg-white border border-[#E7E7E7] hover:border-[#E50914] hover:text-[#E50914] text-xs font-semibold text-[#171717] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {service.title}
                </Link>
              ))}
            </div>
          )}

          {isSafeVideoUrl(svcContent.sectionVideoUrl) && (
            <div className="pt-4 max-w-3xl mx-auto">
              <ResponsiveVideo src={svcContent.sectionVideoUrl} title={svcContent.bannerHeading} />
            </div>
          )}
        </motion.div>
      </section>

      {/* Dynamic Service Sections */}
      <div className="divide-y divide-[#E7E7E7]">
        {skills.map((service, idx) => {
          const serviceSlug = getServiceSlug(service);
          return (
            <section key={service.id} id={service.id} className="py-16 sm:py-20 bg-white overflow-x-clip">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  {/* Text Content — second on mobile (< lg), left column on desktop (lg+) */}
                  <Reveal direction="right" className="order-2 lg:order-1 lg:col-span-7 space-y-5">
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-xl bg-red-50 text-[#E50914] flex items-center justify-center border border-red-100 shrink-0">
                        {renderServiceIcon(service.icon)}
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                        Service {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717] tracking-tight">
                      <Link
                        to={`/services/${serviceSlug}`}
                        className="text-left hover:text-[#E50914] transition-colors cursor-pointer"
                      >
                        {service.title}
                      </Link>
                    </h2>

                    <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
                      {service.fullDesc || service.shortDesc}
                    </p>

                    {service.deliverables.length > 0 && (
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 pt-1">
                        {service.deliverables.slice(0, 4).map((item, dIdx) => (
                          <li
                            key={dIdx}
                            className="flex items-start gap-2.5 text-xs sm:text-sm font-medium text-[#171717] leading-snug"
                          >
                            <CheckCircleIcon className="w-4 h-4 text-[#E50914] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {service.skills.length > 0 && (
                      <p className="text-xs font-semibold text-[#626262] pt-1">
                        <span className="text-[#171717]">Core Focus: </span>
                        {service.skills.join(' · ')}
                      </p>
                    )}

                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <Link
                        to={`/services/${serviceSlug}`}
                        className="btn-brand-primary group inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#C6000D] text-white px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                      >
                        <span>View Service Page</span>
                        <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </Link>
                      <Link
                        to="/contact"
                        contactService={service.title}
                        className="btn-brand-secondary inline-flex items-center gap-2 bg-white border border-[#E7E7E7] text-[#171717] px-4 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
                      >
                        <span>Request Quote</span>
                      </Link>
                    </div>
                  </Reveal>

                  {/* Service Visual — first on mobile (< lg), compact right column on desktop (lg+) */}
                  <Reveal
                    direction="left"
                    delay={0.08}
                    className="order-1 lg:order-2 lg:col-span-5 space-y-4"
                  >
                    <Link
                      to={`/services/${serviceSlug}`}
                      aria-label={`Explore ${service.title}`}
                      className="group block aspect-[4/3] w-full lg:max-h-[340px] rounded-2xl border border-[#E7E7E7] hover:border-[#E50914] shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden bg-[#F8F9FB]"
                    >
                      <ServiceImage
                        src={resolveServiceImage(service)}
                        fallbackSrc={getLocalStudioFallbackServiceImage(service)}
                        alt={service.imageAlt || `${service.title} visual showcase`}
                        width={900}
                        height={675}
                        className="w-full h-full"
                        imgClassName="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </Link>

                    {isSafeVideoUrl(service.videoUrl) && (
                      <div>
                        <ResponsiveVideo src={service.videoUrl} title={service.title} />
                      </div>
                    )}
                  </Reveal>
                </div>
              </div>
            </section>
          );
        })}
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
            <Link
              to="/contact"
              className="btn-brand-primary group bg-[#E50914] hover:bg-[#C6000D] text-white px-7 py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{svcContent.ctaButtonLabel}</span>
              <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
};
