import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, Pencil, Trash2, X, Video, Image as ImageIcon } from 'lucide-react';
import { BuiltInPagesContent, ServiceIconKey, SkillServiceItem } from '../../types';
import { siteApi } from '../../services/siteApi';
import { getServiceSlug } from '../../utils/serviceSlug';
import { getServiceSubPageDetail } from '../../data/servicePageDetails';
import { VideoUploadField } from './VideoUploadField';
import { ImageUploadField } from './ImageUploadField';
import { resolveServiceImage } from '../../utils/serviceImages';

interface AdminSkillsTabProps {
  skills: SkillServiceItem[];
  pagesContent?: BuiltInPagesContent;
  token: string;
  onUpdated: (skills: SkillServiceItem[]) => void;
  onManageSubPage?: (slug: string) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

interface SkillFormState {
  title: string;
  shortDesc: string;
  fullDesc: string;
  skillsText: string;
  deliverablesText: string;
  icon: ServiceIconKey;
  imageUrl: string;
  videoUrl: string;
}

const EMPTY_FORM: SkillFormState = {
  title: '',
  shortDesc: '',
  fullDesc: '',
  skillsText: '',
  deliverablesText: '',
  icon: 'layers',
  imageUrl: '',
  videoUrl: '',
};

export const AdminSkillsTab: React.FC<AdminSkillsTabProps> = ({
  skills,
  pagesContent,
  token,
  onUpdated,
  onManageSubPage,
  onNotify,
}) => {
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState<SkillFormState>(EMPTY_FORM);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId('new');
  };

  const openEdit = (svc: SkillServiceItem) => {
    setForm({
      title: svc.title,
      shortDesc: svc.shortDesc,
      fullDesc: svc.fullDesc,
      skillsText: svc.skills.join(', '),
      deliverablesText: svc.deliverables.join('\n'),
      icon: svc.icon,
      imageUrl: svc.imageUrl || '',
      videoUrl: svc.videoUrl || '',
    });
    setEditingId(svc.id);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || !editingId) return;
    if (!form.title.trim()) {
      onNotify('Service / skill group title is required.', true);
      return;
    }

    const payload = {
      title: form.title.trim(),
      shortDesc: form.shortDesc.trim(),
      fullDesc: form.fullDesc.trim() || form.shortDesc.trim(),
      skills: form.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      deliverables: form.deliverablesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      icon: form.icon,
      imageUrl: form.imageUrl.trim(),
      videoUrl: form.videoUrl.trim(),
    };

    setIsSaving(true);
    try {
      if (editingId === 'new') {
        const created = await siteApi.createSkill(payload, token);
        onUpdated([...skills, created]);
        onNotify(`Added service "${created.title}".`);
      } else {
        const updated = await siteApi.updateSkill(editingId, payload, token);
        onUpdated(skills.map((s) => (s.id === editingId ? updated : s)));
        onNotify(`Updated service "${updated.title}".`);
      }
      setEditingId(null);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save service.', true);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await siteApi.deleteSkill(id, token);
      onUpdated(skills.filter((s) => s.id !== id));
      setConfirmDeleteId(null);
      onNotify('Service / skill removed.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to remove service.', true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#E7E7E7] rounded-xl p-5">
        <div>
          <h2 className="text-base font-bold text-[#171717]">Skills &amp; Services ({skills.length})</h2>
          <p className="text-xs text-[#626262] mt-0.5">
            Displayed on the Home page Core Pillars cards, Services catalog, Contact form dropdown, and Chatbot.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="btn-brand-primary inline-flex items-center justify-center gap-2 bg-[#E50914] hover:bg-[#C6000D] text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add Skill / Service</span>
        </button>
      </div>

      {editingId && (
        <form onSubmit={handleSave} className="bg-white border border-[#E7E7E7] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7E7E7]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] hover:border-[#E50914] text-xs font-bold text-[#171717] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#171717]">
                {editingId === 'new' ? 'Add Skill / Service' : 'Edit Skill / Service'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="p-1.5 rounded-lg text-[#626262] hover:text-[#171717] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. AI Solutions & Automation"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                Icon Theme
              </label>
              <select
                value={form.icon}
                onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value as ServiceIconKey }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              >
                <option value="sparkles">AI / Sparkles</option>
                <option value="trending">Growth / Trending</option>
                <option value="video">Video / Creative</option>
                <option value="code">Code / Engineering</option>
                <option value="saas">SaaS / Cloud Platform</option>
                <option value="palette">Brand / Design</option>
                <option value="layers">Architecture / Layers</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
              Home Card Short Summary
            </label>
            <textarea
              rows={2}
              value={form.shortDesc}
              onChange={(e) => setForm((p) => ({ ...p, shortDesc: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                Full Service Description
              </label>
              <textarea
                rows={4}
                value={form.fullDesc}
                onChange={(e) => setForm((p) => ({ ...p, fullDesc: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                Deliverables (one per line)
              </label>
              <textarea
                rows={4}
                value={form.deliverablesText}
                onChange={(e) => setForm((p) => ({ ...p, deliverablesText: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
              Skill Tags (comma-separated)
            </label>
            <input
              type="text"
              value={form.skillsText}
              onChange={(e) => setForm((p) => ({ ...p, skillsText: e.target.value }))}
              placeholder="React, TypeScript, Technical SEO, LLM Pipelines"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
            />
          </div>

          <div className="pt-2 border-t border-[#E7E7E7] space-y-4">
            <ImageUploadField
              label="Service Showcase Image (Displayed on /services — Auto-WebP Compressed)"
              value={form.imageUrl}
              folder="skills"
              onChange={(url) => setForm((p) => ({ ...p, imageUrl: url }))}
              onNotify={onNotify}
              compact
            />

            <VideoUploadField
              label="Service Demo / Explainer Video (Optional)"
              value={form.videoUrl}
              folder="skills"
              onChange={(url) => setForm((p) => ({ ...p, videoUrl: url }))}
              onNotify={onNotify}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-[#E7E7E7]">
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="px-4 py-2 rounded-lg border border-[#E7E7E7] text-xs font-semibold text-[#171717] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="btn-brand-primary px-5 py-2 rounded-lg bg-[#E50914] hover:bg-[#C6000D] text-white text-xs font-bold cursor-pointer"
            >
              {isSaving ? 'Saving...' : editingId === 'new' ? 'Create Service' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {skills.map((svc) => (
          <div
            key={svc.id}
            className="bg-white border border-[#E7E7E7] rounded-xl p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-20 h-14 rounded-lg overflow-hidden border border-[#E7E7E7] bg-[#F8F9FB] shrink-0">
                    <img
                      src={resolveServiceImage(svc)}
                      alt={svc.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono uppercase text-[#E50914] font-bold">
                      {svc.icon}
                    </span>
                    <h3 className="text-base font-bold text-[#171717] truncate">{svc.title}</h3>
                    <p className="text-[11px] font-mono text-[#626262] mt-0.5 break-all">
                      /services/{getServiceSlug(svc)}
                    </p>
                  </div>
                </div>

                {confirmDeleteId === svc.id ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleDelete(svc.id)}
                      className="px-2.5 py-1 rounded bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-1 rounded border border-[#E7E7E7] text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => openEdit(svc)}
                      className="p-1.5 rounded-lg border border-[#E7E7E7] text-[#171717] hover:border-[#E50914] hover:text-[#E50914] cursor-pointer"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setConfirmDeleteId(svc.id)}
                      className="p-1.5 rounded-lg border border-[#E7E7E7] text-[#626262] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <p className="text-xs text-[#626262] mt-2 leading-relaxed">{svc.shortDesc}</p>

              {svc.skills.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {svc.skills.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded bg-[#F8F9FB] border border-[#E7E7E7] text-[11px] font-medium text-[#171717]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#E7E7E7] text-[11px] text-[#626262] font-mono tabular-nums flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span>
                  {(getServiceSubPageDetail(svc, pagesContent?.serviceDetails).offerings || []).length}{' '}
                  services on page
                </span>
                {svc.imageUrl && (
                  <span className="inline-flex items-center gap-1 text-[#171717] font-semibold">
                    <ImageIcon className="w-3 h-3 text-[#E50914]" /> Custom Image
                  </span>
                )}
                {svc.videoUrl && (
                  <span className="inline-flex items-center gap-1 text-[#E50914] font-semibold">
                    <Video className="w-3 h-3" /> Video
                  </span>
                )}
              </div>
              {onManageSubPage && (
                <button
                  type="button"
                  onClick={() => onManageSubPage(getServiceSlug(svc))}
                  className="font-sans inline-flex items-center gap-1 text-xs font-bold text-[#E50914] hover:text-[#C6000D] cursor-pointer"
                >
                  <span>Manage Sub-Page &amp; Services</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
