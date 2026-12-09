import React, { useState } from 'react';
import { Upload, Video, Trash2 } from 'lucide-react';
import { uploadPortfolioVideo, VideoAssetFolder } from '../../lib/supabase';
import { ResponsiveVideo, isSafeVideoUrl } from '../ResponsiveVideo';

interface VideoUploadFieldProps {
  label?: string;
  value: string;
  folder: VideoAssetFolder;
  onChange: (url: string) => void;
  onNotify: (msg: string, isError?: boolean) => void;
  compact?: boolean;
}

export const VideoUploadField: React.FC<VideoUploadFieldProps> = ({
  label = 'Video Showcase (Optional)',
  value,
  folder,
  onChange,
  onNotify,
  compact = false,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [statusText, setStatusText] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || isUploading) return;

    setIsUploading(true);
    setStatusText('Preparing video...');
    try {
      const result = await uploadPortfolioVideo(file, folder, setStatusText);
      onChange(result.publicUrl);
      const formatLabel = result.mimeType.split('/')[1]?.toUpperCase() || 'VIDEO';
      onNotify(
        result.resized
          ? `Auto-resized ${formatLabel} (${result.width}x${result.height}) and uploaded.`
          : `Uploaded ${formatLabel} (${result.width}x${result.height}) in original format; auto-fitted for all screens.`
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to upload video.', true);
    } finally {
      setIsUploading(false);
      setStatusText('');
    }
  };

  return (
    <div className={compact ? 'space-y-2' : 'space-y-2.5'}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#171717]">
          <Video className="w-3.5 h-3.5 text-[#E50914]" />
          <span>{label}</span>
        </label>

        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            <span>Remove Video</span>
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] hover:border-[#E50914] text-xs font-semibold text-[#171717] cursor-pointer">
          <Upload className="w-3.5 h-3.5" />
          <span>{isUploading ? statusText || 'Uploading Video...' : 'Upload Video from Device'}</span>
          <input
            type="file"
            accept="video/mp4,video/webm,video/quicktime,video/ogg,video/x-m4v,.mp4,.webm,.mov,.m4v,.ogg"
            disabled={isUploading}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        <span className="text-[11px] text-[#626262]">
          MP4, WebM, MOV, OGG up to 50 MB &bull; Auto-resized &amp; responsive
        </span>
      </div>

      <input
        type="url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Or paste https://... direct video URL (.mp4, .webm, .mov)"
        className="w-full px-3.5 py-2 rounded-lg border border-[#E7E7E7] bg-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#E50914]"
      />

      {isSafeVideoUrl(value) && (
        <div className={compact ? 'max-w-md pt-1' : 'max-w-lg pt-1'}>
          <ResponsiveVideo src={value} title={label} />
        </div>
      )}
    </div>
  );
};
