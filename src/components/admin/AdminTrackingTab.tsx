import React, { useState, useEffect } from 'react';
import { Save, ShieldAlert, CheckCircle2, AlertCircle } from 'lucide-react';
import { TrackingSettings } from '../../types';
import { siteApi } from '../../services/siteApi';
import {
  extractGa4Id,
  extractGtmId,
  extractMetaPixelId,
  extractMetaVerificationToken,
} from '../../utils/trackingParsers';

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

  const detectedGtm = extractGtmId(form.gtmId);
  const detectedGa4 = extractGa4Id(form.ga4Id);
  const detectedPixel = extractMetaPixelId(form.metaPixelId);
  const detectedGsc = extractMetaVerificationToken(form.gscVerification);
  const detectedBing = extractMetaVerificationToken(form.bingVerification);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    if (form.gtmId.trim() && !detectedGtm) {
      onNotify(
        'Could not find a GTM Container ID (expected GTM-XXXXXXX) in your Google Tag Manager snippet.',
        true
      );
      return;
    }
    if (form.ga4Id.trim() && !detectedGa4) {
      onNotify(
        'Could not find a GA4 Measurement ID (expected G-XXXXXXXXXX) in your Google Analytics 4 snippet.',
        true
      );
      return;
    }
    if (form.metaPixelId.trim() && !detectedPixel) {
      onNotify(
        'Could not find a numeric Meta Pixel ID in your Facebook / Meta Pixel snippet.',
        true
      );
      return;
    }
    if (form.gscVerification.trim() && !detectedGsc) {
      onNotify(
        'Could not extract a verification token from your Google Search Console tag or input.',
        true
      );
      return;
    }
    if (form.bingVerification.trim() && !detectedBing) {
      onNotify(
        'Could not extract a verification token from your Bing Webmaster tag or input.',
        true
      );
      return;
    }

    const normalizedPayload: TrackingSettings = {
      ...form,
      gtmId: detectedGtm,
      ga4Id: detectedGa4,
      metaPixelId: detectedPixel,
      gscVerification: detectedGsc,
      bingVerification: detectedBing,
    };

    setIsSaving(true);
    try {
      const updated = await siteApi.updateTracking(normalizedPayload, token);
      setForm(updated);
      onUpdated(updated);
      onNotify('Analytics & Tracking scripts saved. Active tags run strictly on public routes.');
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
          <span className="font-bold text-[#171717]">Smart Snippet Auto-Extraction &amp; Public Isolation:</span>{' '}
          Paste either raw, unmodified snippets (<span className="font-mono">&lt;script&gt;...&lt;/script&gt;</span>,{' '}
          <span className="font-mono">&lt;noscript&gt;...&lt;/noscript&gt;</span>, or{' '}
          <span className="font-mono">&lt;meta ... /&gt;</span>) or plain IDs/tokens. IDs and tokens are automatically extracted, deduplicated, and injected only on public pages (stripped inside <span className="font-mono">/admin</span>).
        </div>
      </div>

      {/* Tag Providers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* GTM */}
        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#171717]">Google Tag Manager</h3>
              <span className="text-[11px] font-mono text-[#626262]">
                Paste full &lt;script&gt; / &lt;noscript&gt; or GTM-XXXXXXX
              </span>
            </div>
            <ToggleSwitch
              checked={form.gtmEnabled}
              onChange={(val) => setForm((p) => ({ ...p, gtmEnabled: val }))}
              label="Toggle Google Tag Manager"
            />
          </div>
          <textarea
            rows={3}
            value={form.gtmId}
            onChange={(e) => setForm((p) => ({ ...p, gtmId: e.target.value }))}
            placeholder={'GTM-XXXXXXX\n— or paste full GTM <script>...</script> snippet'}
            className="w-full px-3 py-2 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] text-xs font-mono text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914] resize-y"
          />
          <div className="text-[11px] font-medium space-y-1">
            {form.gtmId.trim() ? (
              detectedGtm ? (
                <div className="flex items-center gap-1.5 text-[#16A34A] font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Detected ID: {detectedGtm}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-[#E50914]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Expected GTM-XXXXXXX container ID</span>
                </div>
              )
            ) : null}
            <div className="text-[#626262]">
              Status:{' '}
              <span className={form.gtmEnabled && detectedGtm ? 'text-[#16A34A] font-bold' : ''}>
                {form.gtmEnabled && detectedGtm
                  ? 'Active on public site (<head> + <body>)'
                  : detectedGtm
                  ? 'Inactive (toggle ON above to activate)'
                  : 'Inactive'}
              </span>
            </div>
          </div>
        </div>

        {/* GA4 */}
        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#171717]">Google Analytics 4</h3>
              <span className="text-[11px] font-mono text-[#626262]">
                Paste full gtag.js &lt;script&gt; or G-XXXXXXXXXX
              </span>
            </div>
            <ToggleSwitch
              checked={form.ga4Enabled}
              onChange={(val) => setForm((p) => ({ ...p, ga4Enabled: val }))}
              label="Toggle Google Analytics 4"
            />
          </div>
          <textarea
            rows={3}
            value={form.ga4Id}
            onChange={(e) => setForm((p) => ({ ...p, ga4Id: e.target.value }))}
            placeholder={'G-XXXXXXXXXX\n— or paste full gtag.js <script>...</script> snippet'}
            className="w-full px-3 py-2 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] text-xs font-mono text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914] resize-y"
          />
          <div className="text-[11px] font-medium space-y-1">
            {form.ga4Id.trim() ? (
              detectedGa4 ? (
                <div className="flex items-center gap-1.5 text-[#16A34A] font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Detected ID: {detectedGa4}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-[#E50914]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Expected G-XXXXXXXXXX measurement ID</span>
                </div>
              )
            ) : null}
            <div className="text-[#626262]">
              Status:{' '}
              <span className={form.ga4Enabled && detectedGa4 ? 'text-[#16A34A] font-bold' : ''}>
                {form.ga4Enabled && detectedGa4
                  ? 'Active on public site'
                  : detectedGa4
                  ? 'Inactive (toggle ON above to activate)'
                  : 'Inactive'}
              </span>
            </div>
          </div>
        </div>

        {/* Meta Pixel */}
        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#171717]">Facebook / Meta Pixel</h3>
              <span className="text-[11px] font-mono text-[#626262]">
                Paste full Meta Pixel code or numeric ID
              </span>
            </div>
            <ToggleSwitch
              checked={form.metaPixelEnabled}
              onChange={(val) => setForm((p) => ({ ...p, metaPixelEnabled: val }))}
              label="Toggle Meta Pixel"
            />
          </div>
          <textarea
            rows={3}
            value={form.metaPixelId}
            onChange={(e) => setForm((p) => ({ ...p, metaPixelId: e.target.value }))}
            placeholder={'123456789012345\n— or paste full Meta Pixel base snippet'}
            className="w-full px-3 py-2 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] text-xs font-mono text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914] resize-y"
          />
          <div className="text-[11px] font-medium space-y-1">
            {form.metaPixelId.trim() ? (
              detectedPixel ? (
                <div className="flex items-center gap-1.5 text-[#16A34A] font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Detected ID: {detectedPixel}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-[#E50914]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Expected numeric Meta Pixel ID</span>
                </div>
              )
            ) : null}
            <div className="text-[#626262]">
              Status:{' '}
              <span className={form.metaPixelEnabled && detectedPixel ? 'text-[#16A34A] font-bold' : ''}>
                {form.metaPixelEnabled && detectedPixel
                  ? 'Active on public site'
                  : detectedPixel
                  ? 'Inactive (toggle ON above to activate)'
                  : 'Inactive'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Webmaster Verification Tags */}
      <div className="bg-white border border-[#E7E7E7] rounded-xl p-6 space-y-4">
        <div className="border-b border-[#E7E7E7] pb-3">
          <h2 className="text-base font-bold text-[#171717]">Search Console &amp; Webmaster Verification</h2>
          <p className="text-xs text-[#626262] mt-0.5">
            Paste either the full <span className="font-mono">&lt;meta name=&quot;google-site-verification&quot; content=&quot;...&quot; /&gt;</span> HTML tag or just the verification token string. Verified tokens are injected server-side into raw HTML for crawlers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717]">
              Google Search Console Verification
            </label>
            <textarea
              rows={2}
              value={form.gscVerification}
              onChange={(e) => setForm((p) => ({ ...p, gscVerification: e.target.value }))}
              placeholder={'<meta name="google-site-verification" content="..." />\n— or paste raw token string'}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#E50914] resize-y"
            />
            {form.gscVerification.trim() && (
              detectedGsc ? (
                <p className="text-[11px] font-mono text-[#16A34A] flex items-center gap-1.5 break-all">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Token: {detectedGsc}</span>
                </p>
              ) : (
                <p className="text-[11px] text-[#E50914] flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Invalid tag — paste a valid &lt;meta ... content=&quot;...&quot; /&gt; or token string.</span>
                </p>
              )
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717]">
              Bing Webmaster Verification (msvalidate.01)
            </label>
            <textarea
              rows={2}
              value={form.bingVerification}
              onChange={(e) => setForm((p) => ({ ...p, bingVerification: e.target.value }))}
              placeholder={'<meta name="msvalidate.01" content="..." />\n— or paste raw token string'}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#E50914] resize-y"
            />
            {form.bingVerification.trim() && (
              detectedBing ? (
                <p className="text-[11px] font-mono text-[#16A34A] flex items-center gap-1.5 break-all">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Token: {detectedBing}</span>
                </p>
              ) : (
                <p className="text-[11px] text-[#E50914] flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Invalid tag — paste a valid &lt;meta ... content=&quot;...&quot; /&gt; or token string.</span>
                </p>
              )
            )}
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
                Parses and executes raw &lt;script&gt;, &lt;noscript&gt;, &lt;meta&gt;, and &lt;link&gt; tags (Clarity, Hotjar, Crisp, custom pixels) via live DOM nodes on public routes.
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
            placeholder={'<!-- Paste raw <script>...</script>, <meta>, <link>, or <noscript> snippets for <head> -->'}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] text-xs font-mono text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
          />
        </div>

        <div className="bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#171717]">Custom &lt;body&gt; Scripts</h3>
              <p className="text-[11px] text-[#626262]">
                Parses and executes raw &lt;script&gt; and &lt;noscript&gt; snippets inside &lt;body&gt; on public pages only.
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
            placeholder={'<!-- Paste raw <script>...</script> or <noscript>...</noscript> snippets for <body> -->'}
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
