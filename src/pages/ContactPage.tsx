import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ContactFormData, FormErrors } from '../types';
import { CheckCircleIcon } from '../components/Icons';
import { Reveal } from '../components/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { ResponsiveVideo, isSafeVideoUrl } from '../components/ResponsiveVideo';
import { siteApi } from '../services/siteApi';

interface ContactPageProps {
  initialService?: string;
}

export const ContactPage: React.FC<ContactPageProps> = ({ initialService }) => {
  const { profile, skills, pagesContent } = useSiteData();
  const contactContent = pagesContent.contact;

  const [formData, setFormData] = useState<ContactFormData>({
    fullName: '',
    workEmail: '',
    companyName: '',
    service: initialService || '',
    budget: '',
    message: '',
  });

  useEffect(() => {
    if (initialService) {
      setFormData((prev) => ({ ...prev, service: initialService }));
    }
  }, [initialService]);

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full Name is required.';
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Please enter a valid name (at least 2 characters).';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.workEmail.trim()) {
      newErrors.workEmail = 'Work email is required.';
    } else if (!emailRegex.test(formData.workEmail.trim())) {
      newErrors.workEmail = 'Please provide a valid work email address.';
    }

    if (!formData.service.trim()) {
      newErrors.service = 'Please select a service.';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Please provide details about your project or goal.';
    } else if (formData.message.trim().length < 15) {
      newErrors.message = 'Please provide at least 15 characters of detail.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate() || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const data = await siteApi.submitContact(formData);

      setReferenceId(data.referenceId || null);
      setIsSuccess(true);
      setFormData({
        fullName: '',
        workEmail: '',
        companyName: '',
        service: initialService || '',
        budget: '',
        message: '',
      });
      setErrors({});
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your inquiry. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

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
            {contactContent.bannerEyebrow}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#171717] tracking-tight text-balance">
            {contactContent.bannerHeading}
          </h1>
          <p className="text-sm sm:text-base text-[#626262] leading-relaxed max-w-2xl mx-auto">
            {contactContent.bannerSubtitle}
          </p>
        </motion.div>
      </section>

      {/* Main Grid */}
      <section className="py-16 sm:py-20 bg-white overflow-x-clip">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Form Column */}
            <Reveal direction="right" className="lg:col-span-7 bg-white border border-[#E7E7E7] rounded-3xl p-6 sm:p-10 shadow-xs">
              {submitError && (
                <div role="alert" className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-900 text-xs sm:text-sm font-medium">
                  {submitError}
                </div>
              )}

              {isSuccess && (
                <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 flex items-start gap-3">
                  <CheckCircleIcon className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-xs sm:text-sm">
                      Project Inquiry Received{referenceId ? ` (${referenceId})` : ''}
                    </h4>
                    <p className="text-xs mt-1 text-emerald-800">
                      Thank you for reaching out to {profile.brandName}. Your project details have been delivered to our inbox.
                    </p>
                    <button
                      onClick={() => {
                        setIsSuccess(false);
                        setReferenceId(null);
                      }}
                      className="mt-2 text-xs font-bold text-emerald-700 underline cursor-pointer"
                    >
                      Send another inquiry
                    </button>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <label htmlFor="fullName" className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                    Full Name <span className="text-[#E50914]">*</span>
                  </label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    aria-invalid={!!errors.fullName}
                    aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                    placeholder="e.g. Sarah Jenkins"
                    disabled={isSubmitting}
                    className={`w-full px-4 py-3 rounded-xl border bg-white text-sm text-[#171717] transition-all focus:outline-none focus:ring-2 focus:ring-[#E50914] min-h-[44px] ${
                      errors.fullName ? 'border-red-500 bg-red-50/20' : 'border-[#E7E7E7] hover:border-gray-400'
                    }`}
                  />
                  {errors.fullName && <p id="fullName-error" className="mt-1 text-xs text-red-600 font-medium">{errors.fullName}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="workEmail" className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                      Work Email <span className="text-[#E50914]">*</span>
                    </label>
                    <input
                      type="email"
                      id="workEmail"
                      name="workEmail"
                      value={formData.workEmail}
                      onChange={handleChange}
                      aria-invalid={!!errors.workEmail}
                      aria-describedby={errors.workEmail ? 'workEmail-error' : undefined}
                      placeholder="sarah@company.com"
                      disabled={isSubmitting}
                      className={`w-full px-4 py-3 rounded-xl border bg-white text-sm text-[#171717] transition-all focus:outline-none focus:ring-2 focus:ring-[#E50914] min-h-[44px] ${
                        errors.workEmail ? 'border-red-500 bg-red-50/20' : 'border-[#E7E7E7] hover:border-gray-400'
                      }`}
                    />
                    {errors.workEmail && <p id="workEmail-error" className="mt-1 text-xs text-red-600 font-medium">{errors.workEmail}</p>}
                  </div>

                  <div>
                    <label htmlFor="companyName" className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                      Company Name <span className="text-gray-400 font-normal lowercase">(optional)</span>
                    </label>
                    <input
                      type="text"
                      id="companyName"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      placeholder="Company Inc."
                      disabled={isSubmitting}
                      className="w-full px-4 py-3 rounded-xl border border-[#E7E7E7] hover:border-gray-400 bg-white text-sm text-[#171717] transition-all focus:outline-none focus:ring-2 focus:ring-[#E50914] min-h-[44px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="service" className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                      Service Interested In <span className="text-[#E50914]">*</span>
                    </label>
                    <select
                      id="service"
                      name="service"
                      value={formData.service}
                      onChange={handleChange}
                      aria-invalid={!!errors.service}
                      aria-describedby={errors.service ? 'service-error' : undefined}
                      disabled={isSubmitting}
                      className={`w-full px-4 py-3 rounded-xl border bg-white text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#E50914] min-h-[44px] ${
                        formData.service ? 'text-[#171717]' : 'text-[#626262]'
                      } ${
                        errors.service ? 'border-red-500 bg-red-50/20' : 'border-[#E7E7E7] hover:border-gray-400'
                      }`}
                    >
                      <option value="" disabled>Select your service</option>
                      {skills.map((svc) => (
                        <option key={svc.id} value={svc.title}>
                          {svc.title}
                        </option>
                      ))}
                      {initialService &&
                        initialService !== 'Integrated / Multiple Services' &&
                        !skills.some((svc) => svc.title === initialService) && (
                          <option value={initialService}>{initialService}</option>
                        )}
                      <option value="Integrated / Multiple Services">Integrated / Multiple Services</option>
                    </select>
                    {errors.service && <p id="service-error" className="mt-1 text-xs text-red-600 font-medium">{errors.service}</p>}
                  </div>

                  <div>
                    <label htmlFor="budget" className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                      Estimated Budget <span className="text-gray-400 font-normal lowercase">(optional)</span>
                    </label>
                    <select
                      id="budget"
                      name="budget"
                      value={formData.budget}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      className={`w-full px-4 py-3 rounded-xl border border-[#E7E7E7] hover:border-gray-400 bg-white text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#E50914] min-h-[44px] ${
                        formData.budget ? 'text-[#171717]' : 'text-[#626262]'
                      }`}
                    >
                      <option value="">Select range</option>
                      <option value="50$ to 500$">50$ to 500$</option>
                      <option value="501$ to 1000$">501$ to 1000$</option>
                      <option value="1001$ to 1500$">1001$ to 1500$</option>
                      <option value="1501$ to 2000$">1501$ to 2000$</option>
                      <option value="2001$ to 2500$">2001$ to 2500$</option>
                      <option value="2501$ to 3000$">2501$ to 3000$</option>
                      <option value="3001$ to 3500$">3001$ to 3500$</option>
                      <option value="3501$ to 4000$">3501$ to 4000$</option>
                      <option value="4001$ to 4500$">4001$ to 4500$</option>
                      <option value="4501$ to 5000$">4501$ to 5000$</option>
                      <option value="To be discussed">To be discussed</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                    Project Details <span className="text-[#E50914]">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    aria-invalid={!!errors.message}
                    aria-describedby={errors.message ? 'message-error' : undefined}
                    placeholder="Provide a brief overview of your business goals, timeline, and current pain points..."
                    disabled={isSubmitting}
                    className={`w-full px-4 py-3 rounded-xl border bg-white text-sm text-[#171717] transition-all focus:outline-none focus:ring-2 focus:ring-[#E50914] ${
                      errors.message ? 'border-red-500 bg-red-50/20' : 'border-[#E7E7E7] hover:border-gray-400'
                    }`}
                  />
                  {errors.message && <p id="message-error" className="mt-1 text-xs text-red-600 font-medium">{errors.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-brand-primary w-full bg-[#E50914] hover:bg-[#C6000D] disabled:bg-gray-400 text-white font-bold py-3.5 rounded-xl text-sm uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 cursor-pointer min-h-[48px]"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      <span>Processing Inquiry...</span>
                    </>
                  ) : (
                    <span>{contactContent.submitButtonLabel}</span>
                  )}
                </button>
              </form>
            </Reveal>

            {/* Contact Details Column */}
            <Reveal direction="left" delay={0.08} className="lg:col-span-5 space-y-6">
              <div className="bg-[#F8F9FB] border border-[#E7E7E7] rounded-3xl p-6 sm:p-8 space-y-6">
                <h3 className="text-xl font-bold text-[#171717]">
                  {contactContent.channelsHeading}
                </h3>
                <p className="text-sm text-[#626262] leading-relaxed">
                  {contactContent.channelsSubtitle}
                </p>

                <div className="space-y-3.5 pt-1">
                  <div className="p-4 bg-white rounded-xl border border-[#E7E7E7] hover:border-[#E50914] transition-colors">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                      Business Email
                    </span>
                    <span className="text-sm font-semibold text-[#171717] font-mono select-all break-all">
                      {profile.email}
                    </span>
                  </div>

                  {profile.phone && (
                    <div className="p-4 bg-white rounded-xl border border-[#E7E7E7] hover:border-[#E50914] transition-colors">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                        Phone / WhatsApp
                      </span>
                      <span className="text-sm font-semibold text-[#171717] font-mono select-all break-all">
                        {profile.phone}
                      </span>
                    </div>
                  )}

                  <div className="p-4 bg-white rounded-xl border border-[#E7E7E7] hover:border-[#E50914] transition-colors">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                      Location
                    </span>
                    <span className="text-sm font-semibold text-[#171717]">
                      {profile.location}
                    </span>
                  </div>

                  <div className="p-4 bg-white rounded-xl border border-[#E7E7E7] hover:border-[#E50914] transition-colors">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                      Operating Hours
                    </span>
                    <span className="text-sm font-semibold text-[#171717]">
                      {profile.operatingHours}
                    </span>
                  </div>
                </div>
              </div>

              {isSafeVideoUrl(contactContent.sectionVideoUrl) && (
                <ResponsiveVideo src={contactContent.sectionVideoUrl} title={contactContent.channelsHeading} />
              )}

              <div className="p-6 sm:p-8 border border-[#E7E7E7] rounded-3xl bg-white text-center space-y-2 shadow-xs hover:border-[#E50914] transition-colors">
                <p className="text-base sm:text-lg font-bold text-[#171717]">
                  {contactContent.quoteText}
                </p>
                <p className="text-xs text-[#626262]">
                  {contactContent.quoteSubtext}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
};
