import React, { useState, useEffect } from 'react';
import { Upload, Save, Trash2, Shield } from 'lucide-react';
import { SiteProfile } from '../../types';
import { siteApi } from '../../services/siteApi';
import { supabase, uploadPortfolioAsset } from '../../lib/supabase';

interface AdminProfileTabProps {
  profile: SiteProfile;
  token: string;
  adminEmail: string | null;
  onUpdated: (profile: SiteProfile) => void;
  onCredentialsUpdated: (token: string, email: string) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export const AdminProfileTab: React.FC<AdminProfileTabProps> = ({
  profile,
  token,
  adminEmail,
  onUpdated,
  onCredentialsUpdated,
  onNotify,
}) => {
  const [form, setForm] = useState<SiteProfile>(profile);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [loginEmail, setLoginEmail] = useState(adminEmail || '');
  const [newPassword, setNewPassword] = useState('');
  const [isUpdatingCreds, setIsUpdatingCreds] = useState(false);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  useEffect(() => {
    if (adminEmail) {
      setLoginEmail(adminEmail);
    }
  }, [adminEmail]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || isUploadingImage) return;

    setIsUploadingImage(true);
    try {
      const publicUrl = await uploadPortfolioAsset(file, 'profile', {
        maxWidth: 800,
        quality: 0.85,
      });
      setForm((prev) => ({ ...prev, profileImage: publicUrl }));
      onNotify('Founder / profile photo compressed (WebP 800px) and uploaded to storage. Click Save to publish.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to upload profile photo.', true);
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    try {
      const updated = await siteApi.updateProfile(form, token);
      onUpdated(updated);
      onNotify('Site profile and contact settings saved and synced live.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save profile settings.', true);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-6">
      {/* Brand & Profile Identity */}
      <div className="bg-white border border-[#E7E7E7] rounded-xl p-6 space-y-5">
        <div className="border-b border-[#E7E7E7] pb-3">
          <h2 className="text-base font-bold text-[#171717]">Brand Identity &amp; Hero Content</h2>
          <p className="text-xs text-[#626262] mt-0.5">
            Updates immediately reflect across the Navbar, Home hero, About page, Footer, and Chatbot.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
              Brand / Agency Name
            </label>
            <input
              type="text"
              required
              value={form.brandName}
              onChange={(e) => setForm((p) => ({ ...p, brandName: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
              Owner / Display Name
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
            Hero Headline / Title
          </label>
          <input
            type="text"
            required
            value={form.headline}
            onChange={(e) => setForm((p) => ({ ...p, headline: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
            Hero Subheadline
          </label>
          <textarea
            rows={2}
            value={form.subheadline}
            onChange={(e) => setForm((p) => ({ ...p, subheadline: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
            About / Bio Text
          </label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
              Mission Statement
            </label>
            <textarea
              rows={2}
              value={form.mission}
              onChange={(e) => setForm((p) => ({ ...p, mission: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
              Vision Statement
            </label>
            <textarea
              rows={2}
              value={form.vision}
              onChange={(e) => setForm((p) => ({ ...p, vision: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
            />
          </div>
        </div>

        {/* Profile Image Upload */}
        <div className="pt-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1">
            Profile / Founder Portrait Image (Upload or URL)
          </label>
          <p className="text-[11px] text-[#626262] mb-2">
            Auto-compressed to WebP (max 800px, quality 0.85). Also acts as default Founder portrait on /about unless overridden in Pages &amp; Content &rarr; About Page.
          </p>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-20 h-20 rounded-xl border border-[#E7E7E7] bg-[#F8F9FB] overflow-hidden flex items-center justify-center shrink-0">
              {form.profileImage ? (
                <img src={form.profileImage} alt="Profile preview" className="w-full h-full object-cover" />
              ) : (
                <span className="text-[11px] font-mono text-[#626262]">No image</span>
              )}
            </div>
            <div className="flex-1 w-full space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] hover:border-[#E50914] text-xs font-semibold text-[#171717] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploadingImage ? 'Uploading...' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    disabled={isUploadingImage}
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                {form.profileImage && (
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, profileImage: '' }))}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#E7E7E7] text-xs font-semibold text-[#DC2626] hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
              <input
                type="url"
                value={form.profileImage.startsWith('data:') ? '' : form.profileImage}
                onChange={(e) => setForm((p) => ({ ...p, profileImage: e.target.value }))}
                placeholder="Or paste https://... image URL"
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-xs text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Contact Info */}
      <div className="bg-white border border-[#E7E7E7] rounded-xl p-6 space-y-5">
        <div className="border-b border-[#E7E7E7] pb-3">
          <h2 className="text-base font-bold text-[#171717]">Contact Information</h2>
          <p className="text-xs text-[#626262] mt-0.5">
            Synced with the Contact page, Footer, and WhatsApp chatbot replies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
              Business Email
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm font-mono text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
              Phone / WhatsApp Number
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="+8801612750504"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm font-mono text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
              Location
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
              Operating Hours
            </label>
            <input
              type="text"
              value={form.operatingHours}
              onChange={(e) => setForm((p) => ({ ...p, operatingHours: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
            />
          </div>
        </div>
      </div>

      {/* Social Media Links */}
      <div className="bg-white border border-[#E7E7E7] rounded-xl p-6 space-y-5">
        <div className="border-b border-[#E7E7E7] pb-3">
          <h2 className="text-base font-bold text-[#171717]">Social Media Links</h2>
          <p className="text-xs text-[#626262] mt-0.5">
            Leave blank to hide any social link from the public footer.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(['linkedin', 'facebook', 'github', 'twitter', 'youtube', 'instagram'] as const).map((key) => (
            <div key={key}>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
                {key === 'twitter' ? 'X / Twitter URL' : `${key} URL`}
              </label>
              <input
                type="url"
                value={form.socialLinks[key] || ''}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    socialLinks: { ...p.socialLinks, [key]: e.target.value },
                  }))
                }
                placeholder={`https://${key}.com/...`}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] text-xs font-mono text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="btn-brand-primary inline-flex items-center gap-2 bg-[#E50914] hover:bg-[#C6000D] disabled:bg-gray-400 text-white px-6 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? 'Saving Changes...' : 'Save Site & Profile Settings'}</span>
        </button>
      </div>
    </form>

    {/* Admin Credentials Update Form */}
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (isUpdatingCreds) return;
        if (!supabase) {
          onNotify('Supabase Auth is not configured.', true);
          return;
        }
        const trimmedEmail = loginEmail.trim();
        if (!trimmedEmail) {
          onNotify('Admin login email cannot be empty.', true);
          return;
        }
        if (!newPassword && trimmedEmail === (adminEmail || '')) {
          onNotify('Enter a new email or password to update.', true);
          return;
        }
        if (newPassword && newPassword.length < 8) {
          onNotify('New password must be at least 8 characters.', true);
          return;
        }
        setIsUpdatingCreds(true);
        try {
          const updates: { email?: string; password?: string } = {};
          if (trimmedEmail !== (adminEmail || '')) {
            updates.email = trimmedEmail;
          }
          if (newPassword) {
            updates.password = newPassword;
          }
          const { data, error } = await supabase.auth.updateUser(updates);
          if (error) {
            throw new Error(error.message || 'Failed to update Supabase Auth credentials.');
          }
          const { data: sessionData } = await supabase.auth.getSession();
          const nextToken = sessionData.session?.access_token || token;
          const nextEmail = data.user?.email || trimmedEmail;
          onCredentialsUpdated(nextToken, nextEmail);
          setNewPassword('');
          onNotify(
            updates.email
              ? `Supabase credential update requested for ${trimmedEmail}. Check your inbox if email confirmation is enabled.`
              : 'Admin password updated in Supabase Auth.'
          );
        } catch (err) {
          onNotify(err instanceof Error ? err.message : 'Failed to update admin credentials.', true);
        } finally {
          setIsUpdatingCreds(false);
        }
      }}
      className="mt-6 bg-white border border-[#E7E7E7] rounded-xl p-6 space-y-5"
    >
      <div className="border-b border-[#E7E7E7] pb-3 flex items-center gap-2.5">
        <Shield className="w-4 h-4 text-[#E50914]" />
        <div>
          <h2 className="text-base font-bold text-[#171717]">Admin Login Credentials</h2>
          <p className="text-xs text-[#626262] mt-0.5">
            Change your /admin login email or rotate your administrator password.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
            Admin Login Email
          </label>
          <input
            type="email"
            required
            value={loginEmail}
            onChange={(e) => setLoginEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm font-mono text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5">
            New Password <span className="text-gray-400 font-normal lowercase">(leave blank to keep current)</span>
          </label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Min. 8 characters"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E7E7] text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914]"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isUpdatingCreds}
          className="btn-brand-dark inline-flex items-center gap-2 bg-[#171717] text-white px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
        >
          <span>{isUpdatingCreds ? 'Updating...' : 'Update Admin Credentials'}</span>
        </button>
      </div>
    </form>
  </>
  );
};
