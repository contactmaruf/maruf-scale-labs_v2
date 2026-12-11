import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { ImageAssetFolder, uploadPortfolioAsset } from '../../lib/supabase';

export function isSafeImageUrl(raw?: string): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

interface ImageUploadFieldProps {
  label?: string;
  value: string;
  altValue?: string;
  folder: ImageAssetFolder;
  onChange: (url: string) => void;
  onAltChange?: (alt: string) => void;
  onNotify: (msg: string, isError?: boolean) => void;
  compact?: boolean;
  uploadButtonLabel?: string;
  maxWidth?: number;
  quality?: number;
  helperText?: string;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label = 'Image (Optional)',
  value,
  altValue = '',
  folder,
  onChange,
  onAltChange,
  onNotify,
  compact = false,
  uploadButtonLabel = 'Upload Image from Device',
  maxWidth,
  quality,
  helperText,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => {
    setPreviewFailed(false);
  }, [value]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || isUploading) return;

    setIsUploading(true);
    try {
      const publicUrl = await uploadPortfolioAsset(file, folder, { maxWidth, quality });
      onChange(publicUrl);
      onNotify('Image optimized (WebP) and uploaded to portfolio-assets storage.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to upload image.', true);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={compact ? 'space-y-2' : 'space-y-2.5'}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#171717]">
          <ImageIcon className="w-3.5 h-3.5 text-[#E50914]" />
          <span>{label}</span>
        </label>

        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            <span>Remove Image</span>
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] hover:border-[#E50914] text-xs font-semibold text-[#171717] cursor-pointer">
          <Upload className="w-3.5 h-3.5" />
          <span>{isUploading ? 'Compressing & Uploading...' : uploadButtonLabel}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,.png,.jpg,.jpeg,.webp,.gif"
            disabled={isUploading}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        <span className="text-[11px] text-[#626262]">
          {helperText ||
            `Auto-compressed to WebP (max ${maxWidth ?? 1200}px) \u2022 PNG, JPG, WEBP, GIF`}
        </span>
      </div>

      <div className={onAltChange ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5' : ''}>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Or paste https://... image URL"
          className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] bg-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#E50914]"
        />

        {onAltChange && (
          <input
            type="text"
            value={altValue}
            onChange={(e) => onAltChange(e.target.value)}
            placeholder="Image alt text for SEO (optional)"
            className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#E50914]"
          />
        )}
      </div>

      {isSafeImageUrl(value) && !previewFailed && (
        <div
          className={`${
            compact ? 'max-w-xs' : 'max-w-sm'
          } rounded-xl border border-[#E7E7E7] bg-[#F8F9FB] overflow-hidden`}
        >
          <img
            src={value}
            alt={altValue || label}
            referrerPolicy="no-referrer"
            onError={() => setPreviewFailed(true)}
            className="w-full max-h-48 object-cover block"
          />
        </div>
      )}

      {isSafeImageUrl(value) && previewFailed && (
        <p className="text-xs text-[#DC2626]">
          Could not load preview for this image URL. Upload a file or verify the URL is publicly accessible.
        </p>
      )}
    </div>
  );
};
