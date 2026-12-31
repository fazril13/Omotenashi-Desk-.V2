import type { CGAssetItem, EndingId } from '../types/game';

export const TOTAL_CG_COUNT = 95;
export const TOTAL_AUDIO_COUNT = 112;
export const IMAGE_BASE_PATH = '/assets/images';
export const AUDIO_BASE_PATH = '/assets/audio';

export const ENDING_ORDER: EndingId[] = [
  'ending_1_rui',
  'ending_2_hana',
  'ending_3_neutral',
  'ending_4_bad',
];

/**
 * Legacy preview list retained only for lightweight callers.
 * Full 95-CG Gallery catalog lives in `src/data/assetManifest.ts` (`FULL_GALLERY_CATALOG`).
 */
export const GALLERY_CATALOG: CGAssetItem[] = [];

export function getImageAssetPath(filename: string): string {
  const clean = filename.trim().replace(/^\/+/, '');
  return `${IMAGE_BASE_PATH}/${clean}`;
}

export function getAudioAssetPath(filename: string): string {
  const clean = filename.trim().replace(/^\/+/, '');
  return `${AUDIO_BASE_PATH}/${clean}`;
}

/**
 * Rejects Vite SPA fallback HTML responses (HTTP 200 text/html) so missing physical assets
 * are never falsely reported as present during asset audit.
 */
export function isRealAssetResponse(
  response: { ok: boolean; headers: { get(name: string): string | null } },
  kind: 'image' | 'audio'
): boolean {
  if (!response.ok) return false;
  const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
  if (!contentType || contentType.includes('text/html')) return false;
  if (kind === 'image') {
    return contentType.startsWith('image/');
  }
  return (
    contentType.startsWith('audio/') ||
    contentType.includes('octet-stream')
  );
}

/**
 * Checks whether an image file exists under `/assets/images/[filename]`.
 */
export async function checkImageAsset(filename: string): Promise<{
  filename: string;
  path: string;
  exists: boolean;
}> {
  const clean = filename.trim().replace(/^\/+/, '');
  const path = getImageAssetPath(clean);

  if (typeof fetch !== 'function' || !clean) {
    return { filename: clean, path, exists: false };
  }

  try {
    const response = await fetch(path, { method: 'HEAD' });
    return { filename: clean, path, exists: isRealAssetResponse(response, 'image') };
  } catch {
    return { filename: clean, path, exists: false };
  }
}

/**
 * Checks whether an audio file exists under `/assets/audio/[filename]`.
 * Uses HEAD first so large `.mp3` payloads are not downloaded just to probe existence.
 */
export async function checkAudioAsset(filename: string): Promise<{
  filename: string;
  path: string;
  exists: boolean;
}> {
  const clean = filename.trim().replace(/^\/+/, '');
  const path = getAudioAssetPath(clean);

  if (typeof fetch !== 'function' || !clean) {
    return { filename: clean, path, exists: false };
  }

  try {
    const response = await fetch(path, { method: 'HEAD' });
    return { filename: clean, path, exists: isRealAssetResponse(response, 'audio') };
  } catch {
    return { filename: clean, path, exists: false };
  }
}
