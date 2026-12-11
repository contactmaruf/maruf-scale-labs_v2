import { createClient, SupabaseClient } from '@supabase/supabase-js';

function cleanEnvValue(value: string): string {
  return (value || '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .trim()
    .replace(/^["'`]+|["'`]+$/g, '')
    .trim();
}

export function normalizeSupabaseUrl(raw: string): string {
  let cleaned = cleanEnvValue(raw);
  if (!cleaned) return '';

  // Support accidental markdown link formatting like [https://xyz.supabase.co](https://xyz.supabase.co)
  const markdownLink = cleaned.match(/^\[[^\]]+\]\(([^)]+)\)$/);
  if (markdownLink?.[1]) {
    cleaned = cleanEnvValue(markdownLink[1]);
  }

  // Only prepend https:// if no scheme is present
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(cleaned)) {
    cleaned = `https://${cleaned.replace(/^\/+/, '')}`;
  }

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    // Strictly return base origin (scheme + host + optional port), stripping any trailing slash or path
    return parsed.origin;
  } catch {
    return '';
  }
}

const supabaseUrl = normalizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL || '');
const supabaseAnonKey = cleanEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY || '');

export const STORAGE_BUCKET = 'portfolio-assets';

export const isSupabaseConfigured = Boolean(supabaseUrl) && Boolean(supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
]);

const MAX_PRE_COMPRESS_BYTES = 12 * 1024 * 1024; // 12 MB source limit before client-side compression
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB uploaded limit
const MAX_IMAGE_WIDTH = 1200;
const WEBP_QUALITY = 0.8;

export interface ImageCompressionOptions {
  maxWidth?: number;
  quality?: number;
}

export type ImageAssetFolder = 'profile' | 'projects' | 'seo' | 'blogs' | 'skills' | 'services';

const IMAGE_EXT_TO_MIME: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
};

function loadDrawableImage(file: File): Promise<{
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(file)
      .then((bitmap) => ({
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => {
          ctx.drawImage(bitmap, 0, 0, w, h);
        },
        cleanup: () => {
          bitmap.close();
        },
      }))
      .catch(() => loadImageViaElement(file));
  }
  return loadImageViaElement(file);
}

function loadImageViaElement(file: File): Promise<{
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
}> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => {
          ctx.drawImage(img, 0, 0, w, h);
        },
        cleanup: () => {
          URL.revokeObjectURL(objectUrl);
        },
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to decode image for compression.'));
    };
    img.src = objectUrl;
  });
}

async function compressImageToWebP(
  file: File,
  sourceMime: string,
  maxImageWidth = MAX_IMAGE_WIDTH,
  webpQuality = WEBP_QUALITY
): Promise<{ blob: Blob; ext: string; mimeType: string }> {
  // Preserve GIF animations untouched
  if (sourceMime === 'image/gif' || typeof document === 'undefined') {
    return { blob: file, ext: 'gif', mimeType: sourceMime };
  }

  try {
    const drawable = await loadDrawableImage(file);
    try {
      const srcWidth = drawable.width || maxImageWidth;
      const srcHeight = drawable.height || Math.round((srcWidth * 9) / 16);
      const scale = srcWidth > maxImageWidth ? maxImageWidth / srcWidth : 1;
      const targetWidth = Math.max(1, Math.round(srcWidth * scale));
      const targetHeight = Math.max(1, Math.round(srcHeight * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return {
          blob: file,
          ext: sourceMime === 'image/jpeg' ? 'jpg' : sourceMime.split('/')[1] || 'png',
          mimeType: sourceMime,
        };
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      drawable.draw(ctx, targetWidth, targetHeight);

      const webpBlob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((b) => resolve(b), 'image/webp', webpQuality);
      });

      if (webpBlob && webpBlob.size > 0 && webpBlob.type === 'image/webp') {
        // Keep WebP unless the file was already WebP at valid width and re-encoding enlarged it
        if (sourceMime !== 'image/webp' || srcWidth > maxImageWidth || webpBlob.size <= file.size) {
          return {
            blob: webpBlob,
            ext: 'webp',
            mimeType: 'image/webp',
          };
        }
      }
    } finally {
      drawable.cleanup();
    }
  } catch {
    // Fallback to original file if canvas conversion fails in an unusual browser environment
  }

  return {
    blob: file,
    ext: sourceMime === 'image/jpeg' ? 'jpg' : sourceMime.split('/')[1] || 'png',
    mimeType: sourceMime,
  };
}

export async function uploadPortfolioAsset(
  file: File,
  folder: ImageAssetFolder,
  options?: ImageCompressionOptions
): Promise<string> {
  if (!supabase || !isSupabaseConfigured) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to upload images.'
    );
  }

  const extFromName = (file.name.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const normalizedType = (file.type || '').toLowerCase().split(';')[0].trim();
  const resolvedMime = ALLOWED_IMAGE_TYPES.has(normalizedType)
    ? normalizedType
    : IMAGE_EXT_TO_MIME[extFromName] || '';

  if (!resolvedMime) {
    throw new Error('Please upload a PNG, JPG, WEBP, or GIF image.');
  }

  if (file.size > MAX_PRE_COMPRESS_BYTES) {
    throw new Error('Source image file size must be 12 MB or less.');
  }

  const compressed = await compressImageToWebP(
    file,
    resolvedMime,
    options?.maxWidth ?? MAX_IMAGE_WIDTH,
    options?.quality ?? WEBP_QUALITY
  );

  if (compressed.blob.size > MAX_UPLOAD_BYTES) {
    throw new Error('Compressed image size still exceeds 5 MB. Please choose a smaller image.');
  }

  const uniqueName = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${compressed.ext}`;
  const filePath = `${folder}/${uniqueName}`;

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, compressed.blob, {
      cacheControl: '31536000',
      upsert: false,
      contentType: compressed.mimeType,
    });

  if (error) {
    throw new Error(error.message || 'Failed to upload image to Supabase Storage.');
  }

  const { data: publicUrlData } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(data.path);

  if (!publicUrlData?.publicUrl) {
    throw new Error('Image uploaded, but public URL could not be resolved.');
  }

  return publicUrlData.publicUrl;
}

export type VideoAssetFolder = 'projects' | 'blogs' | 'skills' | 'pages' | 'sections';

export interface UploadedVideoResult {
  publicUrl: string;
  width: number;
  height: number;
  resized: boolean;
  mimeType: string;
}

const ALLOWED_VIDEO_EXTENSIONS = new Set(['mp4', 'webm', 'mov', 'm4v', 'ogg']);

const EXTENSION_TO_MIME: Record<string, string> = {
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  ogg: 'video/ogg',
};

const MIME_TO_EXTENSION: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/x-m4v': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'video/ogg': 'ogg',
};

const MAX_VIDEO_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB Supabase bucket limit
const MAX_VIDEO_DIMENSION = 1280; // Auto-downscale oversized 4K/FHD videos to 720p-max bounding box

function resolveVideoMimeAndExt(file: File): { mimeType: string; ext: string } | null {
  const rawType = (file.type || '').toLowerCase().split(';')[0].trim();
  const extFromName = (file.name.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  if (rawType && MIME_TO_EXTENSION[rawType]) {
    const ext = ALLOWED_VIDEO_EXTENSIONS.has(extFromName) ? extFromName : MIME_TO_EXTENSION[rawType];
    return { mimeType: rawType, ext };
  }

  if (ALLOWED_VIDEO_EXTENSIONS.has(extFromName)) {
    return {
      mimeType: EXTENSION_TO_MIME[extFromName] || 'video/mp4',
      ext: extFromName,
    };
  }

  return null;
}

function makeEvenDimension(n: number): number {
  const rounded = Math.max(2, Math.round(n));
  return rounded % 2 === 0 ? rounded : rounded - 1;
}

function readVideoMetadata(file: File): Promise<{ width: number; height: number; duration: number }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;

    const cleanup = () => {
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(objectUrl);
    };

    const timeout = window.setTimeout(() => {
      cleanup();
      reject(new Error('Timed out reading video metadata.'));
    }, 8000);

    video.onloadedmetadata = () => {
      window.clearTimeout(timeout);
      const width = video.videoWidth || 1280;
      const height = video.videoHeight || 720;
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      cleanup();
      resolve({ width, height, duration });
    };

    video.onerror = () => {
      window.clearTimeout(timeout);
      cleanup();
      reject(new Error('Could not decode selected video file.'));
    };

    video.src = objectUrl;
  });
}

async function resizeVideoInCurrentFormat(
  file: File,
  mimeType: string,
  targetWidth: number,
  targetHeight: number,
  duration: number
): Promise<File | null> {
  if (
    typeof MediaRecorder === 'undefined' ||
    !MediaRecorder.isTypeSupported(mimeType) ||
    duration <= 0 ||
    duration > 90
  ) {
    return null;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');

    if (!ctx || typeof canvas.captureStream !== 'function') {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
      return;
    }

    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = objectUrl;

    let rafId = 0;
    let finished = false;
    let recorder: MediaRecorder | null = null;

    const cleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      video.pause();
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(objectUrl);
    };

    const failGracefully = () => {
      if (finished) return;
      finished = true;
      if (recorder && recorder.state !== 'inactive') {
        try {
          recorder.stop();
        } catch {
          // ignore
        }
      }
      cleanup();
      resolve(null);
    };

    const safetyTimeout = window.setTimeout(failGracefully, Math.min(120_000, Math.max(15_000, duration * 2500)));

    video.onerror = () => {
      window.clearTimeout(safetyTimeout);
      failGracefully();
    };

    video.oncanplay = async () => {
      if (finished || recorder) return;
      try {
        const canvasStream = canvas.captureStream(30);
        const videoStreamFn = (
          video as HTMLVideoElement & {
            captureStream?: () => MediaStream;
            mozCaptureStream?: () => MediaStream;
          }
        ).captureStream ||
          (
            video as HTMLVideoElement & {
              mozCaptureStream?: () => MediaStream;
            }
          ).mozCaptureStream;

        if (typeof videoStreamFn === 'function') {
          try {
            const audioTracks = videoStreamFn.call(video).getAudioTracks();
            audioTracks.forEach((track) => canvasStream.addTrack(track));
          } catch {
            // Proceed without audio track if browser restricts captureStream
          }
        }

        const chunks: Blob[] = [];
        recorder = new MediaRecorder(canvasStream, {
          mimeType,
          videoBitsPerSecond: 2_200_000,
        });

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            chunks.push(ev.data);
          }
        };

        recorder.onstop = () => {
          window.clearTimeout(safetyTimeout);
          if (finished) return;
          finished = true;
          cleanup();
          const blob = new Blob(chunks, { type: mimeType });
          if (blob.size > 0 && blob.type.startsWith(mimeType.split('/')[0]) && blob.size <= MAX_VIDEO_UPLOAD_BYTES) {
            const resizedFile = new File([blob], file.name, { type: mimeType });
            resolve(resizedFile);
          } else {
            resolve(null);
          }
        };

        const renderFrame = () => {
          if (finished) return;
          ctx.drawImage(video, 0, 0, targetWidth, targetHeight);
          if (!video.paused && !video.ended) {
            rafId = requestAnimationFrame(renderFrame);
          }
        };

        video.onended = () => {
          if (recorder && recorder.state !== 'inactive') {
            recorder.stop();
          }
        };

        recorder.start(250);
        await video.play();
        renderFrame();
      } catch {
        window.clearTimeout(safetyTimeout);
        failGracefully();
      }
    };
  });
}

export async function uploadPortfolioVideo(
  file: File,
  folder: VideoAssetFolder,
  onStatus?: (stage: string) => void
): Promise<UploadedVideoResult> {
  if (!supabase || !isSupabaseConfigured) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to upload videos.'
    );
  }

  const resolved = resolveVideoMimeAndExt(file);
  if (!resolved) {
    throw new Error('Please upload an MP4, WebM, MOV, M4V, or OGG video file.');
  }

  const { mimeType, ext } = resolved;

  onStatus?.('Reading video dimensions...');
  let width = 1280;
  let height = 720;
  let duration = 0;

  try {
    const meta = await readVideoMetadata(file);
    width = meta.width;
    height = meta.height;
    duration = meta.duration;
  } catch {
    // Allow upload attempt if metadata read fails on a valid container
  }

  let fileToUpload: File = file;
  let resized = false;
  const maxDim = Math.max(width, height);

  if (maxDim > MAX_VIDEO_DIMENSION || file.size > 20 * 1024 * 1024) {
    const scale = maxDim > MAX_VIDEO_DIMENSION ? MAX_VIDEO_DIMENSION / maxDim : 1;
    const targetWidth = makeEvenDimension(width * scale);
    const targetHeight = makeEvenDimension(height * scale);

    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(mimeType)) {
      onStatus?.(`Auto-resizing ${ext.toUpperCase()} (${targetWidth}x${targetHeight})...`);
      const downscaled = await resizeVideoInCurrentFormat(
        file,
        mimeType,
        targetWidth,
        targetHeight,
        duration
      );
      if (downscaled && downscaled.size < file.size) {
        fileToUpload = downscaled;
        width = targetWidth;
        height = targetHeight;
        resized = true;
      }
    }
  }

  if (fileToUpload.size > MAX_VIDEO_UPLOAD_BYTES) {
    throw new Error('Video file size must be 50 MB or less to upload.');
  }

  onStatus?.(`Uploading ${ext.toUpperCase()} to portfolio storage...`);
  const uniqueName = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = `${folder}/${uniqueName}`;

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, fileToUpload, {
      cacheControl: '3600',
      upsert: false,
      contentType: mimeType,
    });

  if (error) {
    throw new Error(error.message || 'Failed to upload video to Supabase Storage.');
  }

  const { data: publicUrlData } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(data.path);

  if (!publicUrlData?.publicUrl) {
    throw new Error('Video uploaded, but public URL could not be resolved.');
  }

  return {
    publicUrl: publicUrlData.publicUrl,
    width,
    height,
    resized,
    mimeType,
  };
}

