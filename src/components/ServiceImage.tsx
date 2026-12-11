import React, { useEffect, useRef, useState } from 'react';
import { Layers } from 'lucide-react';

interface ServiceImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  width?: number;
  height?: number;
  priority?: boolean;
}

export const ServiceImage: React.FC<ServiceImageProps> = ({
  src,
  fallbackSrc,
  alt,
  className = '',
  imgClassName = 'w-full h-full object-cover',
  width = 900,
  height = 562,
  priority = false,
}) => {
  const [activeSrc, setActiveSrc] = useState<string>(src);
  const [loaded, setLoaded] = useState<boolean>(false);
  const [failed, setFailed] = useState<boolean>(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setActiveSrc(src);
    setFailed(false);
    // Avoid flash if cached locally or bundled by Vite
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  const handleError = () => {
    if (fallbackSrc && activeSrc !== fallbackSrc) {
      setActiveSrc(fallbackSrc);
      setLoaded(false);
      return;
    }
    setFailed(true);
  };

  if (failed || !activeSrc) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#F8F9FB] via-[#EFEFEF] to-[#E7E7E7] text-[#626262] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Layers className="w-8 h-8 text-[#E50914]/70 mb-2" />
        <span className="text-xs font-medium px-4 text-center line-clamp-1">{alt}</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F3F4F6] ${className}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#F3F4F6] via-[#E9ECEF] to-[#F3F4F6] animate-pulse"
        />
      )}
      <img
        ref={imgRef}
        src={activeSrc}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={handleError}
        className={`${imgClassName} transition-opacity duration-500 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
