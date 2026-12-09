import React, { useState, useEffect } from 'react';
import { Save, Upload, ExternalLink, Globe, FileCode2, Trash2 } from 'lucide-react';
import { SeoSettings } from '../../types';
import { siteApi } from '../../services/siteApi';
import { uploadPortfolioAsset } from '../../lib/supabase';

interface AdminSeoTabProps {
  seo: SeoSettings;
  token: string;
  onUpdated: (seo: SeoSettings) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export const AdminSeoTab: React.FC<AdminSeoTabProps> = ({
  seo,
  token,
  onUpdated,
  onNotify,
}) => {
  const [form, setForm] = useState<SeoSettings>(seo);
  const [keywordsText, setKeywordsText] = useState(seo.focusKeywords.join(', '));
  const [sitemapPreview, setSitemapPreview] = useState<string>('');
  const [robotsPreview, setRobotsPreview] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingOg, setIsUploadingOg] = useState(false);

  useEffect(() => {
    setForm(seo);
    setKeywordsText(seo.focusKeywords.join(', '));
  }, [seo]);

  const loadCrawlFiles = async () => {
    try {
      const [smRes, rbRes] = await Promise.all([
        fetch('/sitemap.xml'),
        fetch('/robots.txt'),
      ]);
      if (smRes.ok) setSitemapPreview(await smRes.text());
      if (rbRes.ok) setRobotsPreview(await rbRes.text());
    } catch {
      // ignore preview error
    }
  };

  useEffect(() => {
    loadCrawlFiles();
  }, []);

  const handleOgImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || isUploadingOg) return;

    setIsUploadingOg(true);
    try {
      const publicUrl = await uploadPortfolioAsset(file, 'seo');
      setForm((prev) => ({ ...prev, ogImage: publicUrl }));
      onNotify('OG cover image uploaded to portfolio-assets storage. Click Save SEO to publish.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to upload OG cover image.', true);
    } finally {
      setIsUploadingOg(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    const payload: SeoSettings = {
      ...form,
      focusKeywords: keywordsText
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
    };

    setIsSaving(true);
    try {
      const updated = await siteApi.updateSeo(payload, token);
      onUpdated(updated);
      await loadCrawlFiles();
      onNotify('SEO metadata, Open Graph, and crawl directives updated.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save SEO settings.', true);
    } finally {
      setIsSaving(false);
    }
  };

  const titleLen = form.metaTitle.length;
  const descLen = form.metaDescription.length;
  const titleOptimal = titleLen >= 50 && titleLen <= 60;
  const descOptimal = descLen >= 150 && descLen <= 160;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Primary Meta Tags */}
      <div className="bg-white border border-[#E7E7E7] rounded-xl p-6 space-y-5">
        <div className="border-b border-[#E7E7E7] pb-3">
          <h2 className="text-base font-bold text-[#171717]">Search Engine Meta Tags</h2>
          <p className="text-xs text-[#626262] mt-0.5">
            Injected dynamically into document &lt;head&gt; across the public site.
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#171717]">
              Meta Title
            </label>
            <span
              className={`text-xs font-mono tabular-nums font-semibold ${
                titleOptimal ? 'text-[#16A34A]' : titleLen > 65 ? 'text-[#DC2626]' : 'text-[#D97706]'
              }`}
            >
              {titleLen} / 60 chars (Recommended: 50–60)
            </span>
          </div>
          <input
            type="text"
            value={form.metaTitle}
            onChange={(e) => setForm((p) => ({ ...p, metaTitle: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
          />
          <div className="mt-1.5 h-1.5 w-full bg-[#F8F9FB] rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${
                titleOptimal ? 'bg-[#16A34A]' : titleLen > 65 ? 'bg-[#DC2626]' : 'bg-[#D97706]'
              }`}
              style={{ width: `${Math.min(100, Math.round((titleLen / 70) * 100))}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#171717]">
              Meta Description
            </label>
            <span
              className={`text-xs font-mono tabular-nums font-semibold ${
                descOptimal ? 'text-[#16A34A]' : descLen > 170 ? 'text-[#DC2626]' : 'text-[#D97706]'
              }`}
            >
              {descLen} / 160 chars (Recommended: 150–160)
            </span>
          </div>
          <textarea
            rows={3}
            value={form.metaDescription}
            onChange={(e) => setForm((p) => ({ ...p, metaDescription: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
          />
          <div className="mt-1.5 h-1.5 w-full bg-[#F8F9FB] rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${
                descOptimal ? 'bg-[#16A34A]' : descLen > 170 ? 'bg-[#DC2626]' : 'bg-[#D97706]'
              }`}
              style={{ width: `${Math.min(100, Math.round((descLen / 180) * 100))}%` }}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
            Focus Keywords / Meta Keywords (comma-separated)
          </label>
          <input
            type="text"
            value={keywordsText}
            onChange={(e) => setKeywordsText(e.target.value)}
            placeholder="AI Solutions, Digital Marketing, Web Development"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
          />
        </div>

        {/* Live Google SERP Preview */}
        <div className="bg-[#F8F9FB] border border-[#E7E7E7] rounded-xl p-4 space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#626262]">
            Google Search Result Preview
          </span>
          <div className="text-xs font-mono text-emerald-700 truncate pt-1">
            {form.canonicalUrl || 'https://marufscalelabs.com'}
          </div>
          <div className="text-base font-bold text-[#1a0dab] truncate">
            {form.metaTitle || 'Maruf Scale Labs'}
          </div>
          <p className="text-xs text-[#4d5156] line-clamp-2">
            {form.metaDescription || 'Add a compelling 150–160 character meta description.'}
          </p>
        </div>
      </div>

      {/* Open Graph & Social Share Preview */}
      <div className="bg-white border border-[#E7E7E7] rounded-xl p-6 space-y-5">
        <div className="border-b border-[#E7E7E7] pb-3">
          <h2 className="text-base font-bold text-[#171717]">Open Graph &amp; Social Share Preview</h2>
          <p className="text-xs text-[#626262] mt-0.5">
            Controls how your link renders when shared on LinkedIn, X/Twitter, WhatsApp, and Facebook.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                OG Title
              </label>
              <input
                type="text"
                value={form.ogTitle}
                onChange={(e) => setForm((p) => ({ ...p, ogTitle: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                OG Description
              </label>
              <textarea
                rows={2}
                value={form.ogDescription}
                onChange={(e) => setForm((p) => ({ ...p, ogDescription: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                OG Cover Image (1200x630 recommended)
              </label>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] hover:border-[#E50914] text-xs font-semibold text-[#171717] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploadingOg ? 'Uploading...' : 'Upload Cover Image'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    disabled={isUploadingOg}
                    onChange={handleOgImageUpload}
                    className="hidden"
                  />
                </label>
                {form.ogImage && (
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, ogImage: '' }))}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#E7E7E7] text-xs font-semibold text-[#DC2626] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
              <input
                type="url"
                value={form.ogImage.startsWith('data:') ? '' : form.ogImage}
                onChange={(e) => setForm((p) => ({ ...p, ogImage: e.target.value }))}
                placeholder="Or paste https://... OG image URL"
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-xs focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>
          </div>

          {/* Live Social Card Preview */}
          <div className="lg:col-span-5">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#626262] mb-2">
              Social Share Card Preview
            </span>
            <div className="border border-[#E7E7E7] rounded-xl overflow-hidden bg-white">
              <div className="h-36 bg-[#171717] flex items-center justify-center overflow-hidden">
                {form.ogImage ? (
                  <img src={form.ogImage} alt="OG preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center px-4">
                    <div className="w-7 h-7 bg-[#E50914] rounded mx-auto mb-2 flex items-center justify-center">
                      <span className="w-2 h-2 bg-white rotate-45" />
                    </div>
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      No Custom OG Cover Set
                    </span>
                  </div>
                )}
              </div>
              <div className="p-3.5 bg-[#F8F9FB] border-t border-[#E7E7E7]">
                <div className="text-[10px] font-mono uppercase text-[#626262] truncate">
                  {form.canonicalUrl || 'marufscalelabs.com'}
                </div>
                <div className="text-sm font-bold text-[#171717] truncate mt-0.5">
                  {form.ogTitle || form.metaTitle}
                </div>
                <p className="text-xs text-[#626262] line-clamp-2 mt-1">
                  {form.ogDescription || form.metaDescription}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Canonical, Robots, Sitemap */}
      <div className="bg-white border border-[#E7E7E7] rounded-xl p-6 space-y-5">
        <div className="border-b border-[#E7E7E7] pb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#171717]">Indexing, Canonical, Sitemap &amp; Robots</h2>
            <p className="text-xs text-[#626262] mt-0.5">
              Changes update live dynamic endpoints served at /sitemap.xml and /robots.txt.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E7E7E7] text-xs font-mono font-semibold text-[#171717] hover:border-[#E50914]"
            >
              <Globe className="w-3.5 h-3.5 text-[#E50914]" />
              <span>/sitemap.xml</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="/robots.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E7E7E7] text-xs font-mono font-semibold text-[#171717] hover:border-[#E50914]"
            >
              <FileCode2 className="w-3.5 h-3.5 text-[#E50914]" />
              <span>/robots.txt</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
              Canonical Base URL
            </label>
            <input
              type="url"
              value={form.canonicalUrl}
              onChange={(e) => setForm((p) => ({ ...p, canonicalUrl: e.target.value }))}
              placeholder="https://yourdomain.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#E50914]"
            />
          </div>

          <div className="space-y-3 pt-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717]">
              Search Engine Robots Directive
            </label>
            <div className="flex flex-wrap gap-5">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-[#171717] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.robotsIndex}
                  onChange={(e) => setForm((p) => ({ ...p, robotsIndex: e.target.checked }))}
                  className="w-4 h-4 accent-[#E50914]"
                />
                <span>Index ({form.robotsIndex ? 'index' : 'noindex'})</span>
              </label>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-[#171717] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.robotsFollow}
                  onChange={(e) => setForm((p) => ({ ...p, robotsFollow: e.target.checked }))}
                  className="w-4 h-4 accent-[#E50914]"
                />
                <span>Follow Links ({form.robotsFollow ? 'follow' : 'nofollow'})</span>
              </label>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#626262] mb-1.5">
              Live robots.txt Output
            </span>
            <pre className="p-3.5 rounded-lg bg-[#171717] text-gray-200 text-xs font-mono overflow-x-auto h-36">
              {robotsPreview || 'Loading robots.txt...'}
            </pre>
          </div>
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#626262] mb-1.5">
              Live sitemap.xml Output
            </span>
            <pre className="p-3.5 rounded-lg bg-[#171717] text-gray-200 text-xs font-mono overflow-x-auto h-36">
              {sitemapPreview || 'Loading sitemap.xml...'}
            </pre>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="btn-brand-primary inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#C6000D] disabled:bg-gray-400 text-white px-6 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? 'Saving SEO...' : 'Save SEO & Crawl Settings'}</span>
        </button>
      </div>
    </form>
  );
};
