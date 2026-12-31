import { useEffect, useState } from 'react';
import {
  checkAudioAsset,
  getAudioAssetPath,
  getImageAssetPath,
} from '../data/assets';
import { ID_TEXT } from '../i18n/id';

export { checkAudioAsset, getAudioAssetPath, getImageAssetPath };

export interface AssetLoaderProps {
  filename: string;
  alt: string;
  aspectRatio?: '16:9' | '4:3' | '1:1' | '3:4';
  resolutionLabel?: string;
  className?: string;
  compact?: boolean;
}

const ASPECT_CLASS_MAP: Record<
  NonNullable<AssetLoaderProps['aspectRatio']>,
  string
> = {
  '16:9': 'aspect-video',
  '4:3': 'aspect-[4/3]',
  '1:1': 'aspect-square',
  '3:4': 'aspect-[3/4]',
};

const DEFAULT_RESOLUTION_MAP: Record<
  NonNullable<AssetLoaderProps['aspectRatio']>,
  string
> = {
  '16:9': '1920×1080',
  '4:3': '1280×960',
  '1:1': '1080×1080',
  '3:4': '900×1200',
};

export function AssetLoader({
  filename,
  alt,
  aspectRatio = '16:9',
  resolutionLabel,
  className = '',
  compact = false,
}: AssetLoaderProps) {
  const [hasError, setHasError] = useState(false);
  const src = getImageAssetPath(filename);
  const resolvedSize = resolutionLabel ?? DEFAULT_RESOLUTION_MAP[aspectRatio];

  useEffect(() => {
    setHasError(false);
  }, [filename]);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={`${alt} — ${ID_TEXT.asset.missingPrefix} ${filename}`}
        data-missing-asset={filename}
        className={`relative flex w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#2B221C] via-[#221B16] to-[#1A1411] text-[#E9DFD1] border border-[#4A3B2F] ${ASPECT_CLASS_MAP[aspectRatio]} ${className}`}
      >
        {/* Subtle warm hotel architectural drafting lines */}
        <svg
          aria-hidden="true"
          viewBox="0 0 640 360"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
        >
          <path
            d="M0 285 L130 205 L235 255 L365 150 L495 235 L640 165 L640 360 L0 360 Z"
            fill="none"
            stroke="#C89E5C"
            strokeWidth="1.25"
          />
          <path
            d="M0 305 L165 245 L290 290 L430 215 L640 270"
            fill="none"
            stroke="#C89E5C"
            strokeWidth="0.9"
            strokeDasharray="4 6"
          />
          <line
            x1="28"
            y1="28"
            x2="612"
            y2="28"
            stroke="#C89E5C"
            strokeWidth="0.7"
          />
          <line
            x1="28"
            y1="332"
            x2="612"
            y2="332"
            stroke="#C89E5C"
            strokeWidth="0.7"
          />
          <line
            x1="28"
            y1="28"
            x2="28"
            y2="332"
            stroke="#C89E5C"
            strokeWidth="0.7"
          />
          <line
            x1="612"
            y1="28"
            x2="612"
            y2="332"
            stroke="#C89E5C"
            strokeWidth="0.7"
          />
        </svg>

        <div
          className={`relative z-10 flex max-w-[90%] flex-col items-center text-center ${
            compact ? 'gap-1.5 px-3 py-2' : 'gap-2.5 px-6 py-4'
          }`}
        >
          {/* Minimal hotel peak & desk emblem */}
          <svg
            aria-hidden="true"
            viewBox="0 0 40 24"
            className={compact ? 'h-4 w-7 text-[#C89E5C]' : 'h-6 w-10 text-[#C89E5C]'}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 20 L14 8 L20 15 L26 6 L36 20" />
            <line x1="2" y1="20" x2="38" y2="20" />
          </svg>

          <p
            className={`font-mono font-medium tracking-tight text-[#F3ECE1] break-all ${
              compact ? 'text-[11px] leading-tight' : 'text-sm sm:text-base'
            }`}
          >
            {ID_TEXT.asset.missingPrefix} {filename}
          </p>

          <p
            className={`font-mono tabular-nums text-[#C89E5C] ${
              compact ? 'text-[10px]' : 'text-xs'
            }`}
          >
            {aspectRatio} · {resolvedSize}
          </p>

          {!compact && (
            <p className="text-xs text-[#B8AB9B]">
              {ID_TEXT.asset.fallbackSubtitle}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#1D1713] ${ASPECT_CLASS_MAP[aspectRatio]} ${className}`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
