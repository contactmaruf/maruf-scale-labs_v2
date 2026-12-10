import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle2 } from 'lucide-react';
import { ServiceOfferingItem } from '../data/servicePageDetails';
import { siteApi } from '../services/siteApi';

interface ServiceOrderModalProps {
  offering: ServiceOfferingItem | null;
  parentServiceTitle: string;
  onClose: () => void;
}

interface OrderFormErrors {
  fullName?: string;
  workEmail?: string;
  price?: string;
  details?: string;
}

export const ServiceOrderModal: React.FC<ServiceOrderModalProps> = ({
  offering,
  parentServiceTitle,
  onClose,
}) => {
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [price, setPrice] = useState('');
  const [details, setDetails] = useState('');
  const [errors, setErrors] = useState<OrderFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] = useState<{
    title: string;
    price: string;
  } | null>(null);

  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!offering) return;
    setFullName('');
    setWorkEmail('');
    setPrice('');
    setDetails('');
    setErrors({});
    setSubmitError(null);
    setReferenceId(null);
    setSubmittedSummary(null);

    const focusTimer = window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 60);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [offering, onClose]);

  if (!offering) return null;

  const validate = (): boolean => {
    const nextErrors: OrderFormErrors = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = workEmail.trim();
    const trimmedPrice = price.trim();
    const trimmedDetails = details.trim();

    if (!trimmedName || trimmedName.length < 2) {
      nextErrors.fullName = 'Name is required (at least 2 characters).';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail) {
      nextErrors.workEmail = 'Email address is required.';
    } else if (!emailRegex.test(trimmedEmail)) {
      nextErrors.workEmail = 'Please enter a valid email address.';
    }

    if (!trimmedPrice) {
      nextErrors.price = 'Please enter your proposed price or budget.';
    }

    if (!trimmedDetails || trimmedDetails.length < 10) {
      nextErrors.details = 'Please describe your requested service (at least 10 characters).';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const formatBudget = (rawPrice: string): string => {
    const cleaned = rawPrice.trim();
    if (!cleaned) return '';
    return /^\d/.test(cleaned) ? `$${cleaned}` : cleaned;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || isSubmitting) return;

    const normalizedPrice = formatBudget(price);
    const trimmedDetails = details.trim();

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await siteApi.submitContact({
        fullName: fullName.trim(),
        workEmail: workEmail.trim(),
        companyName: `Direct Order (${parentServiceTitle})`,
        service: `[Service Request] ${offering.title}`,
        budget: normalizedPrice,
        message: [
          `Requested Service: ${offering.title}`,
          `Listed Guide Range: ${offering.priceRange}`,
          `Client Proposed Price: ${normalizedPrice}`,
          '',
          'Specific Requirements:',
          trimmedDetails,
        ].join('\n'),
      });

      setSubmittedSummary({
        title: offering.title,
        price: normalizedPrice,
      });
      setReferenceId(response.referenceId || null);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your request right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalNode = (
    <div
      className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-order-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white border border-[#E7E7E7] rounded-2xl shadow-2xl overflow-hidden my-auto"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#F8F9FB] border-b border-[#E7E7E7] flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-mono text-[#E50914] font-semibold tabular-nums">
              {offering.priceRange}
            </div>
            <h2
              id="service-order-modal-title"
              className="text-lg font-extrabold text-[#171717] mt-0.5 leading-snug"
            >
              {offering.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close service request form"
            className="p-2 rounded-lg text-[#626262] hover:text-[#171717] hover:bg-gray-200/70 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {submittedSummary ? (
            <div className="space-y-5 text-center py-2">
              <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-extrabold text-[#171717]">
                  Request Sent to Admin
                </h3>
                {referenceId && (
                  <p className="text-xs font-mono text-[#E50914] font-bold">
                    Reference: {referenceId}
                  </p>
                )}
                <p className="text-sm text-[#626262] leading-relaxed">
                  Your request for <span className="font-semibold text-[#171717]">{submittedSummary.title}</span> at{' '}
                  <span className="font-semibold text-[#171717]">{submittedSummary.price}</span> has been submitted. Our admin panel has been notified and we will follow up via email shortly.
                </p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-brand-primary w-full bg-[#E50914] hover:bg-[#C6000D] text-white font-bold py-3 px-5 rounded-xl text-sm cursor-pointer min-h-[44px]"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {submitError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs font-medium"
                >
                  {submitError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="order-full-name"
                    className="block text-xs font-bold text-[#171717] mb-1.5"
                  >
                    Your Name <span className="text-[#E50914]">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id="order-full-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                    }}
                    disabled={isSubmitting}
                    placeholder="e.g. Sarah Jenkins"
                    aria-invalid={!!errors.fullName}
                    className={`w-full px-3.5 py-2.5 rounded-xl border bg-white text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914] min-h-[44px] ${
                      errors.fullName ? 'border-red-500 bg-red-50/20' : 'border-[#E7E7E7]'
                    }`}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-red-600 font-medium">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="order-email"
                    className="block text-xs font-bold text-[#171717] mb-1.5"
                  >
                    Email Address <span className="text-[#E50914]">*</span>
                  </label>
                  <input
                    id="order-email"
                    type="email"
                    required
                    value={workEmail}
                    onChange={(e) => {
                      setWorkEmail(e.target.value);
                      if (errors.workEmail) setErrors((prev) => ({ ...prev, workEmail: undefined }));
                    }}
                    disabled={isSubmitting}
                    placeholder="you@company.com"
                    aria-invalid={!!errors.workEmail}
                    className={`w-full px-3.5 py-2.5 rounded-xl border bg-white text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914] min-h-[44px] ${
                      errors.workEmail ? 'border-red-500 bg-red-50/20' : 'border-[#E7E7E7]'
                    }`}
                  />
                  {errors.workEmail && (
                    <p className="mt-1 text-xs text-red-600 font-medium">{errors.workEmail}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="order-price"
                  className="block text-xs font-bold text-[#171717] mb-1.5"
                >
                  Proposed Price ({offering.priceRange}) <span className="text-[#E50914]">*</span>
                </label>
                <input
                  id="order-price"
                  type="text"
                  required
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    if (errors.price) setErrors((prev) => ({ ...prev, price: undefined }));
                  }}
                  disabled={isSubmitting}
                  placeholder={offering.pricePlaceholder}
                  aria-invalid={!!errors.price}
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-white text-sm font-mono tabular-nums text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914] min-h-[44px] ${
                    errors.price ? 'border-red-500 bg-red-50/20' : 'border-[#E7E7E7]'
                  }`}
                />
                {errors.price && (
                  <p className="mt-1 text-xs text-red-600 font-medium">{errors.price}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="order-details"
                  className="block text-xs font-bold text-[#171717] mb-1.5"
                >
                  Specific Details About Your Request <span className="text-[#E50914]">*</span>
                </label>
                <textarea
                  id="order-details"
                  rows={4}
                  required
                  value={details}
                  onChange={(e) => {
                    setDetails(e.target.value);
                    if (errors.details) setErrors((prev) => ({ ...prev, details: undefined }));
                  }}
                  disabled={isSubmitting}
                  placeholder={`Describe your tools, goals, deliverables, or timeline for ${offering.title}...`}
                  aria-invalid={!!errors.details}
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-white text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914] ${
                    errors.details ? 'border-red-500 bg-red-50/20' : 'border-[#E7E7E7]'
                  }`}
                />
                {errors.details && (
                  <p className="mt-1 text-xs text-red-600 font-medium">{errors.details}</p>
                )}
              </div>

              <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="px-4 py-2.5 rounded-xl border border-[#E7E7E7] bg-white text-sm font-semibold text-[#171717] hover:border-[#171717] transition-colors cursor-pointer min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-brand-primary px-6 py-2.5 rounded-xl bg-[#E50914] hover:bg-[#C6000D] disabled:bg-gray-400 text-white text-sm font-bold cursor-pointer min-h-[44px] whitespace-nowrap"
                >
                  {isSubmitting ? 'Submitting Request...' : 'Submit Service Request'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document === 'undefined') {
    return modalNode;
  }

  return createPortal(modalNode, document.body);
};
