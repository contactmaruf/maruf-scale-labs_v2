import React, { useState } from 'react';
import { VideoOff } from 'lucide-react';

interface ResponsiveVideoProps {
  src?: string | null;
  title?: string;
  variant?: 'showcase' | 'card';
  className?: string;
}

export function isSafeVideoUrl(raw?: string | null): raw is string {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const ResponsiveVideo: React.FC<ResponsiveVideoProps> = ({
  src,
  title = 'Video showcase',
  variant = 'showcase',
  className = '',
}) => {
  const [aspectRatio, setAspectRatio] = useState<number>(16 / 9);
  const [hasError, setHasError] = useState(false);

  if (!isSafeVideoUrl(src)) return null;

  const handleLoadedMetadata = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const el = e.currentTarget;
    if (el.videoWidth > 0 && el.videoHeight > 0) {
      const natural = el.videoWidth / el.videoHeight;
      // Clamp ratio between 9:16 portrait and 21:9 ultrawide so extreme dimensions never break the layout
      const clamped = Math.min(21 / 9, Math.max(9 / 16, natural));
      setAspectRatio(clamped);
    }
  };

  if (variant === 'card') {
    if (hasError) return null;
    return (
      <video
        src={src}
        title={title}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  if (hasError) {
    return (
      <div
        className={`w-full rounded-xl border border-[#E7E7E7] bg-[#F8F9FB] p-6 flex flex-col items-center justify-center text-center gap-2 ${className}`}
      >
        <VideoOff className="w-6 h-6 text-[#626262]" />
        <p className="text-xs font-semibold text-[#171717]">Video could not be loaded</p>
        <p className="text-[11px] text-[#626262] max-w-sm break-all">{src}</p>
      </div>
    );
  }

  return (
    <div
      className={`w-full max-w-full overflow-hidden rounded-xl border border-[#E7E7E7] bg-[#171717] flex items-center justify-center ${className}`}
      style={{
        aspectRatio: String(aspectRatio),
        maxHeight: '72vh',
      }}
    >
      <video
        src={src}
        title={title}
        controls
        playsInline
        preload="metadata"
        onLoadedMetadata={handleLoadedMetadata}
        onError={() => setHasError(true)}
        className="w-full h-full max-h-[72vh] object-contain"
      />
    </div>
  );
};
