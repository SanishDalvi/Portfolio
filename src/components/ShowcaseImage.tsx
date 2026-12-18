import { useEffect, useState, type CSSProperties } from 'react';
import type { ImageFitMode, ImageFrame } from '../data/portfolio';

export interface ImageDimensions {
  width: number;
  height: number;
  ratio: number;
}

interface ShowcaseImageProps {
  src: string;
  alt: string;
  frame?: ImageFrame;
  /** Default framing mode when frame.fit is undefined */
  defaultFit?: ImageFitMode;
  /** Aspect utility when fit is 'contain' or 'cover' */
  aspectClass?: string;
  className?: string;
  imgClassName?: string;
  onMetaLoaded?: (meta: ImageDimensions & { sampledColor?: string }) => void;
}

/**
 * Samples the median border color of an image so 'contain' framing blends seamlessly
 * into the showcase slot without jarring letterbox bars.
 */
export function sampleImageEdgeColor(img: HTMLImageElement): string | undefined {
  try {
    const size = 16;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return undefined;

    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    const coords = [
      [0, 0],
      [size - 1, 0],
      [0, size - 1],
      [size - 1, size - 1],
      [Math.floor(size / 2), 0],
      [Math.floor(size / 2), size - 1],
      [0, Math.floor(size / 2)],
      [size - 1, Math.floor(size / 2)],
    ];

    let r = 0;
    let g = 0;
    let b = 0;
    let count = 0;

    for (const [x, y] of coords) {
      const idx = (y * size + x) * 4;
      const alpha = data[idx + 3];
      if (alpha < 20) continue;
      r += data[idx];
      g += data[idx + 1];
      b += data[idx + 2];
      count += 1;
    }

    if (!count) return undefined;
    const hex = (v: number) => Math.round(v / count).toString(16).padStart(2, '0');
    return `#${hex(r)}${hex(g)}${hex(b)}`;
  } catch {
    return undefined;
  }
}

export function resolveBackdropColor(backdrop: string | undefined, sampledColor?: string): string {
  if (!backdrop || backdrop === 'auto') {
    return sampledColor || 'var(--surface-subtle)';
  }
  if (backdrop === 'surface') return 'var(--surface-subtle)';
  if (backdrop === 'dark') return '#0b0d12';
  if (backdrop === 'light') return '#f4f6fa';
  return backdrop;
}

/**
 * Bakes any uploaded image + ImageFrame settings into a crisp 16:10 (or custom ratio)
 * PNG/JPG File so the stored asset itself physically matches the showcase frame.
 */
export async function bakeFramedImageFile(
  imageSrc: string,
  frame: ImageFrame,
  targetRatio = 16 / 10,
  outputWidth = 1440,
  sampledColor?: string
): Promise<File> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not load image for showcase baking (CORS blocked).'));
    el.src = imageSrc;
  });

  const outW = outputWidth;
  const outH = Math.round(outputWidth / targetRatio);
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');

  const fit = frame.fit || 'contain';
  const zoom = Math.max(1, frame.zoom ?? 1);
  const posX = Math.min(100, Math.max(0, frame.posX ?? 50)) / 100;
  const posY = Math.min(100, Math.max(0, frame.posY ?? 50)) / 100;

  const autoColor = sampledColor || sampleImageEdgeColor(img) || '#0b0d12';
  const bg =
    !frame.backdrop || frame.backdrop === 'auto'
      ? autoColor
      : frame.backdrop === 'surface'
        ? '#14171a'
        : frame.backdrop === 'dark'
          ? '#0b0d12'
          : frame.backdrop === 'light'
            ? '#f4f6fa'
            : frame.backdrop;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, outW, outH);

  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  let drawW: number;
  let drawH: number;

  if (fit === 'cover') {
    if (imgRatio > targetRatio) {
      drawH = outH * zoom;
      drawW = drawH * imgRatio;
    } else {
      drawW = outW * zoom;
      drawH = drawW / imgRatio;
    }
  } else {
    if (imgRatio > targetRatio) {
      drawW = outW;
      drawH = drawW / imgRatio;
    } else {
      drawH = outH;
      drawW = drawH * imgRatio;
    }
  }

  const dx = (outW - drawW) * posX;
  const dy = (outH - drawH) * posY;
  ctx.drawImage(img, dx, dy, drawW, drawH);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Failed to encode framed image'))), 'image/png');
  });

  return new File([blob], `matched-showcase-${Date.now()}.png`, { type: 'image/png' });
}

/**
 * ShowcaseImage guarantees uploaded screenshots/photos match the showcase container
 * cleanly without unintentional edge cutoff.
 */
export function ShowcaseImage({
  src,
  alt,
  frame,
  defaultFit = 'auto',
  aspectClass = 'aspect-[16/10]',
  className = '',
  imgClassName = '',
  onMetaLoaded,
}: ShowcaseImageProps) {
  const [sampledColor, setSampledColor] = useState<string | undefined>(undefined);
  const [corsFallback, setCorsFallback] = useState(false);

  const fit: ImageFitMode = frame?.fit || defaultFit;
  const zoom = Math.max(1, Math.min(2.5, frame?.zoom ?? 1));
  const posX = Math.min(100, Math.max(0, frame?.posX ?? 50));
  const posY = Math.min(100, Math.max(0, frame?.posY ?? 50));

  useEffect(() => {
    setSampledColor(undefined);
    setCorsFallback(false);
  }, [src]);

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const edgeColor = !corsFallback ? sampleImageEdgeColor(img) : undefined;
    if (edgeColor) setSampledColor(edgeColor);
    onMetaLoaded?.({
      width: img.naturalWidth,
      height: img.naturalHeight,
      ratio: img.naturalWidth / Math.max(1, img.naturalHeight),
      sampledColor: edgeColor,
    });
  };

  const handleError = () => {
    // Some external domains disallow CORS canvas reads; retry cleanly without crossOrigin
    if (!corsFallback) {
      setCorsFallback(true);
    }
  };

  const isAdaptive = fit === 'auto';
  const backdropColor = resolveBackdropColor(frame?.backdrop, sampledColor);

  const imgStyle: CSSProperties =
    fit === 'cover'
      ? {
          objectFit: 'cover',
          objectPosition: `${posX}% ${posY}%`,
          transform: zoom > 1 ? `scale(${zoom})` : undefined,
          transformOrigin: `${posX}% ${posY}%`,
        }
      : fit === 'contain'
        ? {
            objectFit: 'contain',
            objectPosition: `${posX}% ${posY}%`,
            transform: zoom > 1 ? `scale(${zoom})` : undefined,
            transformOrigin: `${posX}% ${posY}%`,
          }
        : {};

  return (
    <div
      className={`relative w-full overflow-hidden ${isAdaptive ? '' : aspectClass} ${className}`}
      style={{ backgroundColor: fit === 'contain' ? backdropColor : 'transparent' }}
    >
      <img
        key={corsFallback ? 'plain' : 'cors'}
        src={src}
        alt={alt}
        crossOrigin={corsFallback ? undefined : 'anonymous'}
        onLoad={handleLoad}
        onError={handleError}
        draggable={false}
        style={imgStyle}
        className={`${isAdaptive ? 'block h-auto w-full' : 'block h-full w-full'} ${imgClassName}`}
      />
    </div>
  );
}
