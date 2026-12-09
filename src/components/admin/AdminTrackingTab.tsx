import React, { useState, useEffect } from 'react';
import { Save, ShieldAlert } from 'lucide-react';
import { TrackingSettings } from '../../types';
import { siteApi } from '../../services/siteApi';

interface AdminTrackingTabProps {
  tracking: TrackingSettings;
  token: string;
  onUpdated: (tracking: TrackingSettings) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

interface ToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}

const ToggleSwitch: React.FC<ToggleProps> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914] ${
      checked ? 'bg-[#16A34A]' : 'bg-gray-300'
    }`}
  >
    <span
      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-200 ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

export const AdminTrackingTab: React.FC<AdminTrackingTabProps> = ({
  tracking,
  token,
  onUpdated,
  onNotify,
}) => {
  const [form, setForm] = useState<TrackingSettings>(tracking);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setForm(tracking);
  }, [tracking]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    if (form.gtmId.trim() && !/^GTM-[A-Z0-9]{4,14}$/i.test(form.gtmId.trim())) {
      onNotify('Invalid GTM Container ID format (expected GTM-XXXXXXX).', true);
      return;
    }
    if (form.ga4Id.trim() && !/^G-[A-Z0-9]{4,16}$/i.test(form.ga4Id.trim())) {
      onNotify('Invalid GA4 Measurement ID format (expected G-XXXXXXXXXX).', true);
      return;
    }
    if (form.metaPixelId.trim() && !/^\d{6,20}$/.test(form.metaPixelId.trim())) {
      onNotify('Invalid Meta Pixel ID (expected numeric ID).', true);
      return;
    }

    setIsSaving(true);
    try {
      const updated = await siteApi.updateTracking(form, token);
      onUpdated(updated);
      onNotify('Analytics & Tracking scripts saved. Active scripts run strictly on public routes.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save tracking settings.', true);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Safety Notice */}
      <div className="bg-[#F8F9FB] border border-[#E7E7E7] rounded-xl p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#E50914] shrink-0 mt-0.5" />
        <div className="text-xs text-[#626262] leading-relaxed">
          <span className="font-bold text-[#171717]">Public-Only Injection Isolation:</span> All enabled analytics tags, pixels, and custom scripts inject automatically into the public portfolio website (<span className="font-mono">/</span>, <span className="font-mono">/services</span>, <span className="font-mono">/portfolio</span>, <span className="font-mono">/blog</span>, <span className="font-mono">/contact</span>) and are completely stripped while inside <span className="font-mono">/admin</span>.
        </div>
      </div>

      {/* Tag Providers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* GTM */}
        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#171717]">Google Tag Manager</h3>
              <span className="text-[11px] font-mono text-[#626262]">GTM-XXXXXXX</span>
            </div>
            <ToggleSwitch
              checked={form.gtmEnabled}
              onChange={(val) => setForm((p) => ({ ...p, gtmEnabled: val }))}
              label="Toggle Google Tag Manager"
            />
          </div>
          <input
            type="text"
            value={form.gtmId}
            onChange={(e) => setForm((p) => ({ ...p, gtmId: e.target.value.toUpperCase() }))}
            placeholder="GTM-XXXXXXX"
            className="w-full px-3 py-2 rounded-lg border border-[#E7E7E7] text-xs font-mono text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
          />
          <div className="text-[11px] font-medium text-[#626262]">
            Status:{' '}
            <span className={form.gtmEnabled && form.gtmId ? 'text-[#16A34A] font-bold' : ''}>
              {form.gtmEnabled && form.gtmId ? 'Active on public site' : 'Inactive'}
            </span>
          </div>
        </div>

        {/* GA4 */}
        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#171717]">Google Analytics 4</h3>
              <span className="text-[11px] font-mono text-[#626262]">G-XXXXXXXXXX</span>
            </div>
            <ToggleSwitch
              checked={form.ga4Enabled}
              onChange={(val) => setForm((p) => ({ ...p, ga4Enabled: val }))}
              label="Toggle Google Analytics 4"
            />
          </div>
          <input
            type="text"
            value={form.ga4Id}
            onChange={(e) => setForm((p) => ({ ...p, ga4Id: e.target.value.toUpperCase() }))}
            placeholder="G-XXXXXXXXXX"
            className="w-full px-3 py-2 rounded-lg border border-[#E7E7E7] text-xs font-mono text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
          />
          <div className="text-[11px] font-medium text-[#626262]">
            Status:{' '}
            <span className={form.ga4Enabled && form.ga4Id ? 'text-[#16A34A] font-bold' : ''}>
              {form.ga4Enabled && form.ga4Id ? 'Active on public site' : 'Inactive'}
            </span>
          </div>
        </div>

        {/* Meta Pixel */}
        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#171717]">Facebook / Meta Pixel</h3>
              <span className="text-[11px] font-mono text-[#626262]">Numeric Pixel ID</span>
            </div>
            <ToggleSwitch
              checked={form.metaPixelEnabled}
              onChange={(val) => setForm((p) => ({ ...p, metaPixelEnabled: val }))}
              label="Toggle Meta Pixel"
            />
          </div>
          <input
            type="text"
            value={form.metaPixelId}
            onChange={(e) => setForm((p) => ({ ...p, metaPixelId: e.target.value }))}
            placeholder="123456789012345"
            className="w-full px-3 py-2 rounded-lg border border-[#E7E7E7] text-xs font-mono text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
          />
          <div className="text-[11px] font-medium text-[#626262]">
            Status:{' '}
            <span className={form.metaPixelEnabled && form.metaPixelId ? 'text-[#16A34A] font-bold' : ''}>
              {form.metaPixelEnabled && form.metaPixelId ? 'Active on public site' : 'Inactive'}
            </span>
          </div>
        </div>
      </div>

      {/* Webmaster Verification Tags */}
      <div className="bg-white border border-[#E7E7E7] rounded-xl p-6 space-y-4">
        <div className="border-b border-[#E7E7E7] pb-3">
          <h2 className="text-base font-bold text-[#171717]">Search Console &amp; Webmaster Verification</h2>
          <p className="text-xs text-[#626262] mt-0.5">
            Paste only the verification content token string (renders &lt;meta name=&quot;google-site-verification&quot; content=&quot;...&quot; /&gt;).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
              Google Search Console Token
            </label>
            <input
              type="text"
              value={form.gscVerification}
              onChange={(e) => setForm((p) => ({ ...p, gscVerification: e.target.value }))}
              placeholder="e.g. abcdef123456_verification_token"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#E50914]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
              Bing Webmaster Verification Token (msvalidate.01)
            </label>
            <input
              type="text"
              value={form.bingVerification}
              onChange={(e) => setForm((p) => ({ ...p, bingVerification: e.target.value }))}
              placeholder="e.g. 0123456789ABCDEF..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#E50914]"
            />
          </div>
        </div>
      </div>

      {/* Custom Head & Body Scripts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#171717]">Custom &lt;head&gt; Scripts</h3>
              <p className="text-[11px] text-[#626262]">
                For Hotjar, Microsoft Clarity, Crisp, or verification snippets.
              </p>
            </div>
            <ToggleSwitch
              checked={form.customHeadEnabled}
              onChange={(val) => setForm((p) => ({ ...p, customHeadEnabled: val }))}
              label="Toggle Custom Head Scripts"
            />
          </div>
          <textarea
            rows={7}
            value={form.customHeadScripts}
            onChange={(e) => setForm((p) => ({ ...p, customHeadScripts: e.target.value }))}
            placeholder={'<!-- Paste <script>...</script> tags for <head> -->'}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] text-xs font-mono text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
          />
        </div>

        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#171717]">Custom &lt;body&gt; Scripts</h3>
              <p className="text-[11px] text-[#626262]">
                Injected before closing &lt;/body&gt; on public pages only.
              </p>
            </div>
            <ToggleSwitch
              checked={form.customBodyEnabled}
              onChange={(val) => setForm((p) => ({ ...p, customBodyEnabled: val }))}
              label="Toggle Custom Body Scripts"
            />
          </div>
          <textarea
            rows={7}
            value={form.customBodyScripts}
            onChange={(e) => setForm((p) => ({ ...p, customBodyScripts: e.target.value }))}
            placeholder={'<!-- Paste <script>...</script> or <noscript>...</noscript> tags -->'}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] text-xs font-mono text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="btn-brand-primary inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#C6000D] disabled:bg-gray-400 text-white px-6 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? 'Saving Scripts...' : 'Save Tracking & Scripts'}</span>
        </button>
      </div>
    </form>
  );
};
