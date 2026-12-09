import React, { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, ArrowLeft, ShieldCheck, AlertTriangle } from 'lucide-react';
import { PageRoute } from '../../types';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

interface AdminLoginProps {
  onSuccess: (token: string, email: string) => void;
  onNavigate: (page: PageRoute) => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess, onNavigate }) => {
  const [email, setEmail] = useState('contact.maruf27@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);

    if (!isSupabaseConfigured || !supabase) {
      setError(
        'Supabase is not configured. Set a valid base VITE_SUPABASE_URL (e.g. https://your-project.supabase.co) and VITE_SUPABASE_ANON_KEY in your environment variables.'
      );
      return;
    }

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        throw new Error(signInError.message || 'Invalid admin email or password.');
      }

      const accessToken = data.session?.access_token;
      const userEmail = data.user?.email || email.trim();

      if (!accessToken) {
        throw new Error('Authentication succeeded, but no active session token was returned.');
      }

      onSuccess(accessToken, userEmail);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FB] flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#626262] hover:text-[#171717] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Website</span>
          </button>

          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-[#171717] flex items-center justify-center">
              <span className="w-2 h-2 bg-[#E50914] rounded-xs transform rotate-45"></span>
            </div>
            <span className="text-xs font-extrabold tracking-wider uppercase text-[#171717]">
              Admin Panel
            </span>
          </div>
        </div>

        <div className="bg-white border border-[#E7E7E7] rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="mb-6">
            <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 text-[#E50914] flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-extrabold text-[#171717]">Sign In to cPanel</h1>
            <p className="text-xs sm:text-sm text-[#626262] mt-1">
              Sign in with your Supabase administrator account to manage pages, projects, SEO, tracking scripts, and messages.
            </p>
          </div>

          {!isSupabaseConfigured && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5"
            >
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Supabase Environment Variables Required</span>
              </div>
              <p className="leading-relaxed">
                Set <code className="font-mono font-semibold">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono font-semibold">VITE_SUPABASE_ANON_KEY</code> in your project environment, run{' '}
                <code className="font-mono">supabase/schema.sql</code>, and create your admin user in Supabase Authentication.
              </p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#626262] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contact.maruf27@gmail.com"
                  disabled={isSubmitting || !isSupabaseConfigured}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E7E7E7] bg-white text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914] disabled:bg-gray-50"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold uppercase tracking-wider text-[#171717] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#626262] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  disabled={isSubmitting || !isSupabaseConfigured}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E7E7E7] bg-white text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#E50914] disabled:bg-gray-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#626262] hover:text-[#171717] cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !isSupabaseConfigured}
              className="btn-brand-primary w-full bg-[#E50914] hover:bg-[#C6000D] disabled:bg-gray-400 text-white font-bold py-3 rounded-xl text-sm shadow-sm cursor-pointer mt-2"
            >
              {isSubmitting ? 'Signing In...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <p className="mt-5 pt-4 border-t border-[#E7E7E7] text-[11px] text-[#626262] leading-relaxed">
            Protected by Supabase Authentication and Row-Level Security (RLS). Only authenticated administrators can modify site data or upload assets.
          </p>
        </div>
      </div>
    </div>
  );
};
