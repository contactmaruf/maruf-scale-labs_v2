import React, { useState } from 'react';
import {
  ArrowLeft,
  Eye,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import {
  BuiltInPagesContent,
  PageRoute,
  ServiceFaqItem,
  ServiceOfferingItem,
  ServiceProcessStep,
  ServiceSubPageDetail,
  SkillServiceItem,
} from '../../types';
import { getServiceSlug } from '../../utils/serviceSlug';
import {
  DEFAULT_SERVICE_DETAIL_MAP,
  getServiceSubPageDetail,
} from '../../data/servicePageDetails';
import { siteApi } from '../../services/siteApi';
import { ImageUploadField } from './ImageUploadField';
import { resolveOfferingImage } from '../../utils/serviceImages';

interface AdminServiceSubPageEditorProps {
  service: SkillServiceItem;
  pagesContent: BuiltInPagesContent;
  token: string;
  onPagesContentUpdated: (updated: BuiltInPagesContent) => void;
  onPreviewRoute: (page: PageRoute, slug?: string) => void;
  onNotify: (msg: string, isError?: boolean) => void;
  onBack: () => void;
}

interface OfferingFormState {
  title: string;
  priceRange: string;
  pricePlaceholder: string;
  briefDesc: string;
  imageUrl: string;
  imageAlt: string;
  includedServicesText: string;
  priceNote: string;
}

const EMPTY_OFFERING_FORM: OfferingFormState = {
  title: '',
  priceRange: '',
  pricePlaceholder: 'e.g. $150',
  briefDesc: '',
  imageUrl: '',
  imageAlt: '',
  includedServicesText: '',
  priceNote: '',
};

function makeOfferingId(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  return `${base || 'service'}-${Date.now().toString(36)}`;
}

export const AdminServiceSubPageEditor: React.FC<AdminServiceSubPageEditorProps> = ({
  service,
  pagesContent,
  token,
  onPagesContentUpdated,
  onPreviewRoute,
  onNotify,
  onBack,
}) => {
  const slug = getServiceSlug(service);
  const initialDetail = getServiceSubPageDetail(service, pagesContent.serviceDetails);

  const [draft, setDraft] = useState<ServiceSubPageDetail>(() => structuredClone(initialDetail));
  const [editingOfferingId, setEditingOfferingId] = useState<string | 'new' | null>(null);
  const [offeringForm, setOfferingForm] = useState<OfferingFormState>(EMPTY_OFFERING_FORM);
  const [confirmDeleteOfferingId, setConfirmDeleteOfferingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const persistDetailToSupabase = async (
    nextDetail: ServiceSubPageDetail,
    successMessage: string
  ): Promise<boolean> => {
    setIsSaving(true);
    try {
      const nextServiceDetails: Record<string, ServiceSubPageDetail> = {
        ...structuredClone(DEFAULT_SERVICE_DETAIL_MAP),
        ...(pagesContent.serviceDetails || {}),
        [slug]: nextDetail,
      };

      const updated = await siteApi.updatePagesContent(
        { serviceDetails: nextServiceDetails },
        token
      );
      onPagesContentUpdated(updated);
      setDraft(structuredClone(nextDetail));
      onNotify(successMessage);
      return true;
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Failed to save changes to Supabase.',
        true
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const openAddOffering = () => {
    setOfferingForm(EMPTY_OFFERING_FORM);
    setEditingOfferingId('new');
    setConfirmDeleteOfferingId(null);
  };

  const openEditOffering = (offering: ServiceOfferingItem) => {
    setOfferingForm({
      title: offering.title,
      priceRange: offering.priceRange,
      pricePlaceholder: offering.pricePlaceholder || 'e.g. $150',
      briefDesc: offering.briefDesc,
      imageUrl: offering.imageUrl || '',
      imageAlt: offering.imageAlt || '',
      includedServicesText: (offering.includedServices || []).join('\n'),
      priceNote: offering.priceNote || '',
    });
    setEditingOfferingId(offering.id);
    setConfirmDeleteOfferingId(null);
  };

  const handleSaveOffering = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || !editingOfferingId) return;

    const title = offeringForm.title.trim();
    const priceRange = offeringForm.priceRange.trim();
    const briefDesc = offeringForm.briefDesc.trim();

    if (!title) {
      onNotify('Service title is required.', true);
      return;
    }
    if (!priceRange) {
      onNotify('Price range is required (e.g. $50–$300 or Starting from $10).', true);
      return;
    }
    if (!briefDesc) {
      onNotify('Service description is required.', true);
      return;
    }

    const includedServices = offeringForm.includedServicesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const priceNote = offeringForm.priceNote.trim();
    const imageUrl = offeringForm.imageUrl.trim();
    const imageAlt = offeringForm.imageAlt.trim();
    const currentOfferings = draft.offerings || [];

    const nextItem: ServiceOfferingItem = {
      id: editingOfferingId === 'new' ? makeOfferingId(title) : editingOfferingId,
      title,
      priceRange,
      pricePlaceholder: offeringForm.pricePlaceholder.trim() || 'e.g. $150',
      briefDesc,
      ...(imageUrl ? { imageUrl } : {}),
      ...(imageAlt ? { imageAlt } : {}),
      includedServices,
      ...(priceNote ? { priceNote } : {}),
    };

    const nextOfferings =
      editingOfferingId === 'new'
        ? [...currentOfferings, nextItem]
        : currentOfferings.map((o) => (o.id === editingOfferingId ? nextItem : o));

    const nextDetail: ServiceSubPageDetail = {
      ...draft,
      offerings: nextOfferings,
    };

    const ok = await persistDetailToSupabase(
      nextDetail,
      editingOfferingId === 'new'
        ? `Added "${title}" to /services/${slug} and saved to Supabase.`
        : `Updated "${title}" on /services/${slug} in Supabase.`
    );

    if (ok) {
      setEditingOfferingId(null);
      setOfferingForm(EMPTY_OFFERING_FORM);
    }
  };

  const handleDeleteOffering = async (offeringId: string) => {
    if (isSaving) return;
    const currentOfferings = draft.offerings || [];
    const target = currentOfferings.find((o) => o.id === offeringId);
    const nextDetail: ServiceSubPageDetail = {
      ...draft,
      offerings: currentOfferings.filter((o) => o.id !== offeringId),
    };

    const ok = await persistDetailToSupabase(
      nextDetail,
      `Removed "${target?.title || 'service'}" from /services/${slug} in Supabase.`
    );
    if (ok) {
      setConfirmDeleteOfferingId(null);
      if (editingOfferingId === offeringId) {
        setEditingOfferingId(null);
      }
    }
  };

  const handleSavePageContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    await persistDetailToSupabase(
      draft,
      `Saved /services/${slug} page content to Supabase.`
    );
  };

  const offerings = draft.offerings || [];

  const updateStep = (idx: number, patch: Partial<ServiceProcessStep>) => {
    setDraft((prev) => ({
      ...prev,
      processSteps: prev.processSteps.map((st, i) => (i === idx ? { ...st, ...patch } : st)),
    }));
  };

  const updateFaq = (idx: number, patch: Partial<ServiceFaqItem>) => {
    setDraft((prev) => ({
      ...prev,
      faqs: prev.faqs.map((fq, i) => (i === idx ? { ...fq, ...patch } : fq)),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] hover:border-[#E50914] text-xs font-bold text-[#171717] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Pages</span>
          </button>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#171717] truncate">{service.title}</h2>
            <p className="text-xs font-mono text-[#626262] truncate">/services/{slug}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onPreviewRoute('services', slug)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E7E7E7] bg-white text-xs font-semibold text-[#171717] hover:border-[#E50914] cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Live Page</span>
          </button>
          <button
            type="button"
            onClick={openAddOffering}
            className="btn-brand-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E50914] hover:bg-[#C6000D] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Service</span>
          </button>
        </div>
      </div>

      {/* Add / Edit Individual Service Offering Form */}
      {editingOfferingId && (
        <form
          onSubmit={handleSaveOffering}
          className="bg-white border-2 border-[#E50914]/40 rounded-xl p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#E7E7E7]">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#E50914]">
              {editingOfferingId === 'new'
                ? `Add New Service to ${service.title}`
                : 'Edit Service Package'}
            </h3>
            <button
              type="button"
              onClick={() => setEditingOfferingId(null)}
              className="p-1.5 rounded-lg text-[#626262] hover:text-[#171717] cursor-pointer"
              aria-label="Close service form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                Service Name *
              </label>
              <input
                type="text"
                required
                value={offeringForm.title}
                onChange={(e) => setOfferingForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. AI Lead Qualification Agent"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                Price Range *
              </label>
              <input
                type="text"
                required
                value={offeringForm.priceRange}
                onChange={(e) => setOfferingForm((p) => ({ ...p, priceRange: e.target.value }))}
                placeholder="e.g. $50–$300"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
              Detailed Service Description *
            </label>
            <textarea
              rows={3}
              required
              value={offeringForm.briefDesc}
              onChange={(e) => setOfferingForm((p) => ({ ...p, briefDesc: e.target.value }))}
              placeholder="Explain what this service delivers, how it works, and the business outcomes..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                Included Deliverables (one per line)
              </label>
              <textarea
                rows={4}
                value={offeringForm.includedServicesText}
                onChange={(e) =>
                  setOfferingForm((p) => ({ ...p, includedServicesText: e.target.value }))
                }
                placeholder={
                  'Custom workflow setup & webhook triggers\nAutomated CRM updates & Slack alerts\nError handling & documentation'
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                  &ldquo;Let&apos;s Do It&rdquo; Price Input Placeholder
                </label>
                <input
                  type="text"
                  value={offeringForm.pricePlaceholder}
                  onChange={(e) =>
                    setOfferingForm((p) => ({ ...p, pricePlaceholder: e.target.value }))
                  }
                  placeholder="e.g. e.g. $150"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                  Highlighted Pricing Note (Optional)
                </label>
                <input
                  type="text"
                  value={offeringForm.priceNote}
                  onChange={(e) => setOfferingForm((p) => ({ ...p, priceNote: e.target.value }))}
                  placeholder="e.g. Note: The final price depends on the length and quality."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[#E7E7E7]">
            <ImageUploadField
              label="Sub-Service Card Header Image (Optional — Uses Topic Fallback if Blank)"
              value={offeringForm.imageUrl}
              altValue={offeringForm.imageAlt}
              folder="services"
              onChange={(url) => setOfferingForm((p) => ({ ...p, imageUrl: url }))}
              onAltChange={(alt) => setOfferingForm((p) => ({ ...p, imageAlt: alt }))}
              onNotify={onNotify}
              compact
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-[#E7E7E7]">
            <button
              type="button"
              onClick={() => setEditingOfferingId(null)}
              className="px-4 py-2 rounded-lg border border-[#E7E7E7] text-xs font-semibold text-[#171717] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="btn-brand-primary inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#E50914] hover:bg-[#C6000D] text-white text-xs font-bold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>
                {isSaving
                  ? 'Saving to Supabase...'
                  : editingOfferingId === 'new'
                  ? 'Add Service & Save to Supabase'
                  : 'Update Service in Supabase'}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* Services & Pricing Packages List on this Sub-Page */}
      <div className="bg-white border border-[#E7E7E7] rounded-xl overflow-hidden">
        <div className="p-5 border-b border-[#E7E7E7] bg-[#F8F9FB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#171717] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#E50914]" />
              <span>Services Inside /services/{slug} ({offerings.length})</span>
            </h3>
            <p className="text-xs text-[#626262] mt-0.5">
              Every service added or edited here syncs directly to Supabase, the live page, and Chatbot answers.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddOffering}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#171717] hover:bg-[#E50914] text-white text-xs font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Service</span>
          </button>
        </div>

        {offerings.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#626262]">
            No service packages listed on this page yet. Click <strong>Add Service</strong> above to create one and save it to Supabase.
          </div>
        ) : (
          <div className="divide-y divide-[#E7E7E7]">
            {offerings.map((offering, idx) => (
              <div
                key={offering.id}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-[#F8F9FB]/60 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div className="w-24 h-16 rounded-lg overflow-hidden border border-[#E7E7E7] bg-[#F8F9FB] shrink-0">
                    <img
                      src={resolveOfferingImage(offering, service)}
                      alt={offering.imageAlt || offering.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#626262] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-sm font-bold text-[#171717]">{offering.title}</span>
                      <span className="text-xs font-mono font-bold text-[#E50914] bg-red-50 border border-red-100 px-2 py-0.5 rounded tabular-nums">
                        {offering.priceRange}
                      </span>
                    </div>
                    <p className="text-xs text-[#626262] leading-relaxed">{offering.briefDesc}</p>

                    {offering.includedServices && offering.includedServices.length > 0 && (
                      <ul className="pt-1 grid grid-cols-1 md:grid-cols-2 gap-1">
                        {offering.includedServices.map((inc, iIdx) => (
                          <li
                            key={iIdx}
                            className="flex items-start gap-1.5 text-[11px] text-[#171717]"
                          >
                            <CheckCircle2 className="w-3 h-3 text-[#E50914] shrink-0 mt-0.5" />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {offering.priceNote && (
                      <p className="text-[11px] font-semibold text-[#E50914] pt-0.5">
                        {offering.priceNote}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {confirmDeleteOfferingId === offering.id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => handleDeleteOffering(offering.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteOfferingId(null)}
                        className="px-2.5 py-1.5 rounded-lg border border-[#E7E7E7] text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditOffering(offering)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E7E7E7] bg-white text-xs font-bold text-[#171717] hover:border-[#E50914] hover:text-[#E50914] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteOfferingId(offering.id)}
                        className="p-1.5 rounded-lg border border-[#E7E7E7] bg-white text-[#626262] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
                        title="Delete service"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sub-Page Overview, Fit, Outcomes, Execution Steps & FAQs Form */}
      <form onSubmit={handleSavePageContent} className="space-y-5">
        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E7E7E7] pb-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                Sub-Page Overview &amp; Messaging
              </h3>
              <p className="text-xs text-[#626262] mt-0.5">
                Controls the overview narrative, Ideal Fit, Expected Outcomes, Execution Roadmap, and FAQs on /services/{slug}.
              </p>
            </div>
            <button
              type="submit"
              disabled={isSaving}
              className="btn-brand-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E50914] hover:bg-[#C6000D] text-white text-xs font-bold cursor-pointer shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving...' : 'Save Page Details'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">Eyebrow Label</label>
              <input
                type="text"
                value={draft.eyebrow}
                onChange={(e) => setDraft((p) => ({ ...p, eyebrow: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">Overview Heading</label>
              <input
                type="text"
                value={draft.overviewHeading}
                onChange={(e) => setDraft((p) => ({ ...p, overviewHeading: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#171717] mb-1">
              Overview Paragraphs (blank line between paragraphs)
            </label>
            <textarea
              rows={4}
              value={draft.overviewParagraphs.join('\n\n')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  overviewParagraphs: e.target.value
                    .split(/\n{2,}/)
                    .map((s) => s.trim())
                    .filter(Boolean),
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">
                Ideal Fit For (one bullet per line)
              </label>
              <textarea
                rows={4}
                value={draft.idealFor.join('\n')}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    idealFor: e.target.value.split('\n').map((l) => l.trim()).filter(Boolean),
                  }))
                }
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">
                Expected Outcomes (one bullet per line)
              </label>
              <textarea
                rows={4}
                value={draft.outcomes.join('\n')}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    outcomes: e.target.value.split('\n').map((l) => l.trim()).filter(Boolean),
                  }))
                }
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[#E7E7E7] space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#171717]">
              Execution Phases ({draft.processSteps.length})
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {draft.processSteps.map((stepItem, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] space-y-2"
                >
                  <div className="text-[11px] font-mono font-bold text-[#E50914]">
                    Phase {stepItem.step || String(idx + 1).padStart(2, '0')}
                  </div>
                  <input
                    type="text"
                    value={stepItem.title}
                    onChange={(e) => updateStep(idx, { title: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded border border-[#E7E7E7] bg-white text-xs font-bold"
                  />
                  <textarea
                    rows={3}
                    value={stepItem.desc}
                    onChange={(e) => updateStep(idx, { desc: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded border border-[#E7E7E7] bg-white text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-[#E7E7E7] space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#171717]">
                Sub-Page FAQs ({draft.faqs.length})
              </h4>
              <button
                type="button"
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    faqs: [...p.faqs, { question: 'New question?', answer: 'Answer here.' }],
                  }))
                }
                className="text-xs font-bold text-[#E50914] hover:underline cursor-pointer"
              >
                + Add FAQ
              </button>
            </div>
            <div className="space-y-3">
              {draft.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono text-[#626262]">FAQ #{idx + 1}</span>
                    {draft.faqs.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            faqs: p.faqs.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-xs text-[#DC2626] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) => updateFaq(idx, { question: e.target.value })}
                    className="w-full px-3 py-1.5 rounded border border-[#E7E7E7] bg-white text-xs font-bold"
                  />
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => updateFaq(idx, { answer: e.target.value })}
                    className="w-full px-3 py-1.5 rounded border border-[#E7E7E7] bg-white text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-[#E7E7E7]">
            <button
              type="submit"
              disabled={isSaving}
              className="btn-brand-primary inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#E50914] hover:bg-[#C6000D] text-white text-xs font-bold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving to Supabase...' : 'Save Sub-Page Details to Supabase'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
