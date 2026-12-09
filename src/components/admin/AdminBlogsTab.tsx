import React, { useState, useMemo } from 'react';
import { ArrowLeft, Plus, Pencil, Trash2, Search, Save, Video, Image as ImageIcon } from 'lucide-react';
import { BlogCategory, BlogPost, BlogSection } from '../../types';
import { siteApi } from '../../services/siteApi';
import { VideoUploadField } from './VideoUploadField';
import { ImageUploadField, isSafeImageUrl } from './ImageUploadField';

interface AdminBlogsTabProps {
  blogs: BlogPost[];
  token: string;
  onUpdated: (blogs: BlogPost[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

const BLOG_CATEGORIES: BlogCategory[] = [
  'AI & Automation',
  'SEO & Marketing',
  'Video & Creative',
  'Web Engineering',
];

function toSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
}

interface BlogFormState {
  title: string;
  slug: string;
  category: BlogCategory;
  publishedAt: string;
  readTime: string;
  excerpt: string;
  metaDescription: string;
  keywordsText: string;
  keyTakeaway: string;
  image: string;
  imageAlt: string;
  videoUrl: string;
  sections: BlogSection[];
}

const EMPTY_BLOG: BlogFormState = {
  title: '',
  slug: '',
  category: 'AI & Automation',
  publishedAt: new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }),
  readTime: '5 min read',
  excerpt: '',
  metaDescription: '',
  keywordsText: '',
  keyTakeaway: '',
  image: '',
  imageAlt: '',
  videoUrl: '',
  sections: [
    {
      heading: 'Introduction',
      paragraphs: ['Write your main opening thoughts here.'],
      bullets: [],
      imageUrl: '',
      imageAlt: '',
      videoUrl: '',
    },
  ],
};

export const AdminBlogsTab: React.FC<AdminBlogsTabProps> = ({
  blogs,
  token,
  onUpdated,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState<BlogFormState>(EMPTY_BLOG);
  const [slugTouched, setSlugTouched] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredBlogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return blogs;
    return blogs.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.excerpt.toLowerCase().includes(q)
    );
  }, [blogs, search]);

  const openCreate = () => {
    setForm(structuredClone(EMPTY_BLOG));
    setSlugTouched(false);
    setEditingId('new');
  };

  const openEdit = (post: BlogPost) => {
    setForm({
      title: post.title,
      slug: post.slug,
      category: post.category,
      publishedAt: post.publishedAt,
      readTime: post.readTime,
      excerpt: post.excerpt,
      metaDescription: post.metaDescription,
      keywordsText: post.keywords.join(', '),
      keyTakeaway: post.keyTakeaway,
      image: post.image || '',
      imageAlt: post.imageAlt || '',
      videoUrl: post.videoUrl || '',
      sections: structuredClone(post.sections || []),
    });
    setSlugTouched(true);
    setEditingId(post.id);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || !editingId) return;

    if (form.title.trim().length < 3) {
      onNotify('Article title must be at least 3 characters.', true);
      return;
    }

    const payload = {
      title: form.title.trim(),
      slug: toSlug(form.slug || form.title),
      category: form.category,
      publishedAt: form.publishedAt.trim(),
      readTime: form.readTime.trim() || '5 min read',
      excerpt: form.excerpt.trim(),
      metaDescription: form.metaDescription.trim() || form.excerpt.trim(),
      keywords: form.keywordsText
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      keyTakeaway: form.keyTakeaway.trim(),
      image: form.image.trim(),
      imageAlt: form.imageAlt.trim(),
      videoUrl: form.videoUrl.trim(),
      sections: form.sections.map((sec) => ({
        heading: sec.heading.trim(),
        paragraphs: sec.paragraphs.map((p) => p.trim()).filter(Boolean),
        bullets:
          sec.bullets && sec.bullets.length > 0
            ? sec.bullets.map((b) => b.trim()).filter(Boolean)
            : undefined,
        imageUrl: sec.imageUrl?.trim() || '',
        imageAlt: sec.imageAlt?.trim() || '',
        videoUrl: sec.videoUrl?.trim() || '',
      })),
    };

    setIsSaving(true);
    try {
      if (editingId === 'new') {
        const created = await siteApi.createBlog(payload, token);
        onUpdated([created, ...blogs]);
        onNotify(`Published new article "${created.title}".`);
      } else {
        const updated = await siteApi.updateBlog(editingId, payload, token);
        onUpdated(blogs.map((b) => (b.id === editingId ? updated : b)));
        onNotify(`Updated article "${updated.title}".`);
      }
      setEditingId(null);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save article.', true);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await siteApi.deleteBlog(id, token);
      onUpdated(blogs.filter((b) => b.id !== id));
      setConfirmDeleteId(null);
      onNotify('Article deleted.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete article.', true);
    }
  };

  if (editingId) {
    return (
      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white border border-[#E7E7E7] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] hover:border-[#E50914] text-xs font-bold text-[#171717] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Articles</span>
            </button>
            <div>
              <h2 className="text-base font-bold text-[#171717]">
                {editingId === 'new' ? 'Write New Article' : 'Edit Blog Article'}
              </h2>
              <p className="text-[11px] font-mono text-[#626262]">
                #/blog/{toSlug(form.slug || form.title) || 'article-slug'}
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="btn-brand-primary inline-flex items-center justify-center gap-2 bg-[#E50914] hover:bg-[#C6000D] text-white px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Saving...' : editingId === 'new' ? 'Publish Article' : 'Save Article'}</span>
          </button>
        </div>

        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-[#171717] mb-1">Article Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((p) => ({
                    ...p,
                    title: val,
                    slug: !slugTouched ? toSlug(val) : p.slug,
                  }));
                }}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">URL Slug</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((p) => ({ ...p, slug: e.target.value }));
                }}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as BlogCategory }))}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm bg-white"
              >
                {BLOG_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">Published Date</label>
              <input
                type="text"
                value={form.publishedAt}
                onChange={(e) => setForm((p) => ({ ...p, publishedAt: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">Read Time</label>
              <input
                type="text"
                value={form.readTime}
                onChange={(e) => setForm((p) => ({ ...p, readTime: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-[#171717] mb-1">Card Excerpt</label>
              <textarea
                rows={2}
                value={form.excerpt}
                onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">SEO Meta Description</label>
              <textarea
                rows={2}
                value={form.metaDescription}
                onChange={(e) => setForm((p) => ({ ...p, metaDescription: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1">
                Keywords (comma-separated)
              </label>
              <textarea
                rows={2}
                value={form.keywordsText}
                onChange={(e) => setForm((p) => ({ ...p, keywordsText: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-[#171717] mb-1">Key Takeaway Callout</label>
              <textarea
                rows={2}
                value={form.keyTakeaway}
                onChange={(e) => setForm((p) => ({ ...p, keyTakeaway: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-sm"
              />
            </div>

            <div className="md:col-span-2 pt-2 border-t border-[#E7E7E7]">
              <ImageUploadField
                label="Article Thumbnail / Cover Image (Optional)"
                uploadButtonLabel="Upload Thumbnail"
                value={form.image}
                altValue={form.imageAlt}
                folder="blogs"
                onChange={(url) => setForm((p) => ({ ...p, image: url }))}
                onAltChange={(alt) => setForm((p) => ({ ...p, imageAlt: alt }))}
                onNotify={onNotify}
              />
            </div>

            <div className="md:col-span-2 pt-2 border-t border-[#E7E7E7]">
              <VideoUploadField
                label="Featured Article Video (Optional)"
                value={form.videoUrl}
                folder="blogs"
                onChange={(url) => setForm((p) => ({ ...p, videoUrl: url }))}
                onNotify={onNotify}
              />
            </div>
          </div>
        </div>

        {/* Article Sections */}
        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
              Article Sections ({form.sections.length})
            </h3>
            <button
              type="button"
              onClick={() =>
                setForm((p) => ({
                  ...p,
                  sections: [
                    ...p.sections,
                    {
                      heading: 'New Section Heading',
                      paragraphs: ['Write section paragraphs here.'],
                      bullets: [],
                      imageUrl: '',
                      imageAlt: '',
                      videoUrl: '',
                    },
                  ],
                }))
              }
              className="px-3 py-1.5 rounded-lg border border-[#E7E7E7] hover:border-[#E50914] text-xs font-bold cursor-pointer"
            >
              + Add Section
            </button>
          </div>

          <div className="space-y-4">
            {form.sections.map((sec, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-[#E7E7E7] bg-[#F8F9FB] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-[#E50914]">Section #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({ ...p, sections: p.sections.filter((_, i) => i !== idx) }))
                    }
                    className="text-xs text-[#DC2626] hover:underline cursor-pointer"
                  >
                    Remove Section
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#171717] mb-1">Heading</label>
                  <input
                    type="text"
                    value={sec.heading}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        sections: p.sections.map((s, i) =>
                          i === idx ? { ...s, heading: e.target.value } : s
                        ),
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E7E7E7] bg-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#171717] mb-1">
                    Paragraphs (separate paragraphs with a blank line)
                  </label>
                  <textarea
                    rows={4}
                    value={sec.paragraphs.join('\n\n')}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        sections: p.sections.map((s, i) =>
                          i === idx
                            ? {
                                ...s,
                                paragraphs: e.target.value.split(/\n{2,}/),
                              }
                            : s
                        ),
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E7E7E7] bg-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#171717] mb-1">
                    Bullet Points (one per line, optional)
                  </label>
                  <textarea
                    rows={2}
                    value={(sec.bullets || []).join('\n')}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        sections: p.sections.map((s, i) =>
                          i === idx
                            ? {
                                ...s,
                                bullets: e.target.value ? e.target.value.split('\n') : [],
                              }
                            : s
                        ),
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E7E7E7] bg-white text-xs"
                  />
                </div>

                <div className="pt-2 border-t border-[#E7E7E7]">
                  <ImageUploadField
                    label={`Section #${idx + 1} Image (Optional)`}
                    uploadButtonLabel="Upload Section Image"
                    value={sec.imageUrl || ''}
                    altValue={sec.imageAlt || ''}
                    folder="blogs"
                    compact
                    onChange={(url) =>
                      setForm((p) => ({
                        ...p,
                        sections: p.sections.map((s, i) =>
                          i === idx ? { ...s, imageUrl: url } : s
                        ),
                      }))
                    }
                    onAltChange={(alt) =>
                      setForm((p) => ({
                        ...p,
                        sections: p.sections.map((s, i) =>
                          i === idx ? { ...s, imageAlt: alt } : s
                        ),
                      }))
                    }
                    onNotify={onNotify}
                  />
                </div>

                <div className="pt-2 border-t border-[#E7E7E7]">
                  <VideoUploadField
                    label={`Section #${idx + 1} Video (Optional)`}
                    value={sec.videoUrl || ''}
                    folder="blogs"
                    compact
                    onChange={(url) =>
                      setForm((p) => ({
                        ...p,
                        sections: p.sections.map((s, i) =>
                          i === idx ? { ...s, videoUrl: url } : s
                        ),
                      }))
                    }
                    onNotify={onNotify}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#171717]">Blog Articles ({blogs.length})</h2>
          <p className="text-xs text-[#626262] mt-0.5">
            Write, edit, or delete articles published on /blog and automatically included in sitemap.xml.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#626262] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles..."
              className="pl-8 pr-3 py-2 rounded-lg border border-[#E7E7E7] text-xs w-full sm:w-56"
            />
          </div>

          <button
            onClick={openCreate}
            className="btn-brand-primary inline-flex items-center justify-center gap-2 bg-[#E50914] hover:bg-[#C6000D] text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Write New Article</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#E7E7E7] rounded-xl overflow-hidden divide-y divide-[#E7E7E7]">
        {filteredBlogs.map((post) => (
          <div
            key={post.id}
            className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8F9FB]/70 transition-colors"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              {isSafeImageUrl(post.image) && (
                <div className="w-16 h-11 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] overflow-hidden shrink-0 hidden sm:block">
                  <img
                    src={post.image}
                    alt={post.imageAlt || post.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover block"
                  />
                </div>
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="font-bold uppercase text-[#E50914]">{post.category}</span>
                  <span className="text-[#626262]">&bull;</span>
                  <span className="text-[#626262]">{post.publishedAt}</span>
                  <span className="text-[#626262]">&bull;</span>
                  <span className="text-[#626262]">{post.readTime}</span>
                  {isSafeImageUrl(post.image) && (
                    <span title="Includes thumbnail image" className="inline-flex items-center gap-1 text-[#171717] font-semibold">
                      <ImageIcon className="w-3 h-3 text-[#E50914]" /> Image
                    </span>
                  )}
                  {post.videoUrl && (
                    <span title="Includes video" className="inline-flex items-center gap-1 text-[#E50914] font-semibold">
                      <Video className="w-3 h-3" /> Video
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-bold text-[#171717] mt-0.5 truncate">{post.title}</h3>
                <p className="text-xs text-[#626262] truncate mt-0.5">{post.excerpt}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => openEdit(post)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E7E7E7] text-xs font-bold text-[#171717] hover:border-[#E50914] hover:text-[#E50914] cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>

              {confirmDeleteId === post.id ? (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    onClick={() => handleDelete(post.id)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => setConfirmDeleteId(null)}
                    className="px-2.5 py-1.5 rounded-lg border border-[#E7E7E7] text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDeleteId(post.id)}
                  className="p-1.5 rounded-lg border border-[#E7E7E7] text-[#626262] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
                  title="Delete Article"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
