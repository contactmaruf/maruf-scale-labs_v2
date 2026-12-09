import React, { useState } from 'react';
import { ArrowLeft, Plus, Pencil, Trash2, Upload, X, ExternalLink, Github, Star, Video } from 'lucide-react';
import { ProjectItem } from '../../types';
import { siteApi } from '../../services/siteApi';
import { resolveProjectImage } from '../../data/projects';
import { uploadPortfolioAsset } from '../../lib/supabase';
import { VideoUploadField } from './VideoUploadField';

interface AdminProjectsTabProps {
  projects: ProjectItem[];
  token: string;
  onUpdated: (projects: ProjectItem[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

interface ProjectFormState {
  title: string;
  category: string;
  typeLabel: string;
  shortDesc: string;
  fullDesc: string;
  toolsText: string;
  deliverablesText: string;
  liveUrl: string;
  githubUrl: string;
  image: string;
  videoUrl: string;
  imageAlt: string;
  featured: boolean;
}

const EMPTY_FORM: ProjectFormState = {
  title: '',
  category: 'AI & Automation',
  typeLabel: 'Concept Project',
  shortDesc: '',
  fullDesc: '',
  toolsText: '',
  deliverablesText: '',
  liveUrl: '',
  githubUrl: '',
  image: '',
  videoUrl: '',
  imageAlt: '',
  featured: false,
};

export const AdminProjectsTab: React.FC<AdminProjectsTabProps> = ({
  projects,
  token,
  onUpdated,
  onNotify,
}) => {
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingThumb, setIsUploadingThumb] = useState(false);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId('new');
  };

  const openEdit = (proj: ProjectItem) => {
    setForm({
      title: proj.title,
      category: proj.category,
      typeLabel: proj.typeLabel,
      shortDesc: proj.shortDesc,
      fullDesc: proj.fullDesc,
      toolsText: proj.tools.join(', '),
      deliverablesText: proj.deliverables.join('\n'),
      liveUrl: proj.liveUrl || '',
      githubUrl: proj.githubUrl || '',
      image: proj.imageKey && !proj.image.startsWith('data:') && !proj.image.startsWith('http') ? '' : proj.image,
      videoUrl: proj.videoUrl || '',
      imageAlt: proj.imageAlt || proj.title,
      featured: Boolean(proj.featured),
    });
    setEditingId(proj.id);
  };

  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || isUploadingThumb) return;

    setIsUploadingThumb(true);
    try {
      const publicUrl = await uploadPortfolioAsset(file, 'projects');
      setForm((prev) => ({ ...prev, image: publicUrl }));
      onNotify('Project thumbnail uploaded to portfolio-assets storage.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to upload thumbnail image.', true);
    } finally {
      setIsUploadingThumb(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || !editingId) return;

    if (!form.title.trim()) {
      onNotify('Project title is required.', true);
      return;
    }

    const payload = {
      title: form.title.trim(),
      category: form.category.trim() || 'Web Design',
      typeLabel: form.typeLabel.trim() || 'Concept Project',
      shortDesc: form.shortDesc.trim(),
      fullDesc: form.fullDesc.trim() || form.shortDesc.trim(),
      tools: form.toolsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      deliverables: form.deliverablesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      liveUrl: form.liveUrl.trim(),
      githubUrl: form.githubUrl.trim(),
      image: form.image.trim(),
      videoUrl: form.videoUrl.trim(),
      imageAlt: form.imageAlt.trim() || form.title.trim(),
      featured: form.featured,
    };

    setIsSaving(true);
    try {
      if (editingId === 'new') {
        const created = await siteApi.createProject(payload, token);
        onUpdated([created, ...projects]);
        onNotify(`Added project "${created.title}".`);
      } else {
        const updated = await siteApi.updateProject(editingId, payload, token);
        onUpdated(projects.map((p) => (p.id === editingId ? updated : p)));
        onNotify(`Updated project "${updated.title}".`);
      }
      setEditingId(null);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save project.', true);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await siteApi.deleteProject(id, token);
      onUpdated(projects.filter((p) => p.id !== id));
      setConfirmDeleteId(null);
      onNotify('Project deleted.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete project.', true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#E7E7E7] rounded-xl p-5">
        <div>
          <h2 className="text-base font-bold text-[#171717]">Portfolio Projects ({projects.length})</h2>
          <p className="text-xs text-[#626262] mt-0.5">
            Featured projects appear on the Home page; all items appear in Portfolio with category filtering.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="btn-brand-primary inline-flex items-center justify-center gap-2 bg-[#E50914] hover:bg-[#C6000D] text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Project</span>
        </button>
      </div>

      {/* Editor Panel */}
      {editingId && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-[#E7E7E7] rounded-xl p-6 space-y-5 shadow-xs"
        >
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
              <h3 className="text-sm font-bold text-[#171717] uppercase tracking-wider">
                {editingId === 'new' ? 'Create New Project' : 'Edit Project'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="p-1.5 rounded-lg text-[#626262] hover:text-[#171717] hover:bg-[#F8F9FB] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Enterprise AI Triage Portal"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                Badge Type
              </label>
              <input
                type="text"
                value={form.typeLabel}
                onChange={(e) => setForm((p) => ({ ...p, typeLabel: e.target.value }))}
                placeholder="Concept Project / Live Project"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                Category
              </label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                placeholder="AI & Automation / Marketing / Web Design"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                Tech Stack Tags (comma-separated)
              </label>
              <input
                type="text"
                value={form.toolsText}
                onChange={(e) => setForm((p) => ({ ...p, toolsText: e.target.value }))}
                placeholder="React, TypeScript, Tailwind CSS, Node.js"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
              Short Summary (Card Preview)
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
                Full Description (Modal)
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
                placeholder={'Responsive Web Portal\nAPI Integration\nDesign System'}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                Live URL (optional)
              </label>
              <input
                type="url"
                value={form.liveUrl}
                onChange={(e) => setForm((p) => ({ ...p, liveUrl: e.target.value }))}
                placeholder="https://example.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                GitHub URL (optional)
              </label>
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm((p) => ({ ...p, githubUrl: e.target.value }))}
                placeholder="https://github.com/username/repo"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717]">
                Project Thumbnail Image
              </label>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] hover:border-[#E50914] text-xs font-semibold text-[#171717] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploadingThumb ? 'Uploading...' : 'Upload Thumbnail'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    disabled={isUploadingThumb}
                    onChange={handleThumbUpload}
                    className="hidden"
                  />
                </label>
                {form.image && (
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, image: '' }))}
                    className="text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
                  >
                    Clear Custom Image
                  </button>
                )}
              </div>
              {form.image && (
                <div className="w-32 h-20 rounded-lg border border-[#E7E7E7] overflow-hidden bg-[#F8F9FB]">
                  <img src={form.image} alt={form.imageAlt || 'Thumbnail preview'} className="w-full h-full object-cover" />
                </div>
              )}
              <input
                type="url"
                value={form.image.startsWith('data:') ? '' : form.image}
                onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                placeholder="Or paste https://... thumbnail URL"
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-xs focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                  SEO Image Alt-Text
                </label>
                <input
                  type="text"
                  value={form.imageAlt}
                  onChange={(e) => setForm((p) => ({ ...p, imageAlt: e.target.value }))}
                  placeholder="Descriptive alt text for search engines"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
                />
              </div>

              <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#171717] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                  className="w-4 h-4 accent-[#E50914]"
                />
                <span>Feature this project on the Home page showcase</span>
              </label>
            </div>
          </div>

          <div className="pt-2 border-t border-[#E7E7E7]">
            <VideoUploadField
              label="Project Video Showcase (Optional)"
              value={form.videoUrl}
              folder="projects"
              onChange={(url) => setForm((p) => ({ ...p, videoUrl: url }))}
              onNotify={onNotify}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E7E7E7]">
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="px-4 py-2 rounded-lg border border-[#E7E7E7] text-xs font-semibold text-[#171717] hover:bg-[#F8F9FB] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="btn-brand-primary px-5 py-2 rounded-lg bg-[#E50914] hover:bg-[#C6000D] text-white text-xs font-bold cursor-pointer"
            >
              {isSaving ? 'Saving...' : editingId === 'new' ? 'Create Project' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {/* Projects Table */}
      <div className="bg-white border border-[#E7E7E7] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8F9FB] border-b border-[#E7E7E7] text-[11px] font-bold uppercase tracking-wider text-[#626262]">
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Tech Stack</th>
                <th className="py-3 px-4">Links</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E7E7] text-xs">
              {projects.map((proj) => (
                <tr key={proj.id} className="hover:bg-[#F8F9FB]/70 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={resolveProjectImage(proj)}
                        alt={proj.imageAlt || proj.title}
                        className="w-12 h-9 rounded-md object-cover border border-[#E7E7E7] shrink-0 bg-[#F8F9FB]"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-[#171717] flex items-center gap-1.5">
                          <span className="truncate">{proj.title}</span>
                          {proj.featured && (
                            <Star className="w-3.5 h-3.5 text-[#E50914] fill-[#E50914] shrink-0" />
                          )}
                          {proj.videoUrl && (
                            <span title="Includes video" className="inline-flex items-center text-[#E50914]">
                              <Video className="w-3.5 h-3.5 shrink-0" />
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#626262] truncate max-w-xs">
                          {proj.typeLabel}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-medium text-[#171717] whitespace-nowrap">
                    {proj.category}
                  </td>
                  <td className="py-3 px-4 text-[#626262] max-w-xs truncate">
                    {proj.tools.join(', ')}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#171717] hover:text-[#E50914]"
                          title="Live URL"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {proj.githubUrl && (
                        <a
                          href={proj.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#171717] hover:text-[#E50914]"
                          title="GitHub URL"
                        >
                          <Github className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {!proj.liveUrl && !proj.githubUrl && (
                        <span className="text-[#626262]">—</span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    {confirmDeleteId === proj.id ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => handleDelete(proj.id)}
                          className="px-2.5 py-1 rounded bg-[#DC2626] text-white font-bold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1 rounded border border-[#E7E7E7] text-[#171717] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openEdit(proj)}
                          className="p-1.5 rounded-lg border border-[#E7E7E7] text-[#171717] hover:border-[#E50914] hover:text-[#E50914] cursor-pointer"
                          title="Edit Project"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(proj.id)}
                          className="p-1.5 rounded-lg border border-[#E7E7E7] text-[#626262] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
                          title="Delete Project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
