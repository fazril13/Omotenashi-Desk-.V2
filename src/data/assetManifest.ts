import type { CGAssetItem, EndingId } from '../types/game';
import type { SpeakerId } from '../types/vn';
import { STORY_DATA, ENDINGS_DATA } from './storyData';
import {
  ENDING_ORDER,
  TOTAL_AUDIO_COUNT,
  TOTAL_CG_COUNT,
  checkAudioAsset,
  checkImageAsset,
} from './assets';

export interface VOAssetItem {
  filename: string;
  speaker: 'RUI' | 'HANA';
  day: number;
  label: string;
  endingId?: EndingId;
}

export interface AssetAuditReport {
  checkedAt: string;
  cgTotal: number;
  cgFound: number;
  cgMissing: number;
  voTotal: number;
  voFound: number;
  voMissing: number;
  foundCgs: string[];
  missingCgs: string[];
  foundVos: string[];
  missingVos: string[];
}

function inferCharacter(
  filename: string,
  speaker: SpeakerId,
  isEnding: boolean
): CGAssetItem['character'] {
  if (isEnding) return 'Ending';
  const upper = filename.toUpperCase();
  if (upper.includes('RUI') || speaker === 'RUI') return 'Rui';
  if (upper.includes('HANA') || speaker === 'HANA') return 'Hana';
  return 'Hotel';
}

function buildCgLabel(
  day: number,
  sceneTitle: string,
  beatId: string | undefined,
  filename: string,
  isEnding: boolean
): string {
  const base = beatId ? `${sceneTitle} · ${beatId}` : sceneTitle;
  if (isEnding) return base;
  const cleanFile = filename.replace(/\.png$/i, '');
  return `${base} (${cleanFile})`;
}

/**
 * Generates the exact deduplicated catalog of all 95 CGs directly from `storyData.ts`
 * (Days 1–12 + all 4 Endings) in chronological story order.
 */
export function buildFullGalleryCatalog(): CGAssetItem[] {
  const seen = new Set<string>();
  const items: CGAssetItem[] = [];

  for (let day = 1; day <= 12; day += 1) {
    const scene = STORY_DATA[day];
    if (!scene) continue;
    for (const line of scene.lines) {
      if (!line.cg || seen.has(line.cg)) continue;
      seen.add(line.cg);
      items.push({
        id: line.cg.replace(/\.png$/i, ''),
        filename: line.cg,
        day,
        labelKey: buildCgLabel(day, scene.title, line.beatId, line.cg, false),
        character: inferCharacter(line.cg, line.speaker, false),
        aspectRatio: '16:9',
        resolution: '1920×1080',
      });
    }
  }

  for (const endingId of ENDING_ORDER) {
    const endingScene = ENDINGS_DATA[endingId];
    if (!endingScene) continue;
    for (const line of endingScene.lines) {
      if (!line.cg || seen.has(line.cg)) continue;
      seen.add(line.cg);
      items.push({
        id: line.cg.replace(/\.png$/i, ''),
        filename: line.cg,
        day: 12,
        labelKey: buildCgLabel(
          12,
          endingScene.title,
          line.beatId,
          line.cg,
          true
        ),
        character: 'Ending',
        aspectRatio: '16:9',
        resolution: '1920×1080',
      });
    }
  }

  return items;
}

/**
 * Generates the exact deduplicated catalog of all 112 VO `.mp3` files from `storyData.ts`.
 * Strictly contains `RUI` and `HANA` voice lines only.
 */
export function buildFullVOList(): VOAssetItem[] {
  const seen = new Set<string>();
  const items: VOAssetItem[] = [];

  for (let day = 1; day <= 12; day += 1) {
    const scene = STORY_DATA[day];
    if (!scene) continue;
    for (const line of scene.lines) {
      if (!line.vo || seen.has(line.vo)) continue;
      if (line.speaker !== 'RUI' && line.speaker !== 'HANA') continue;
      seen.add(line.vo);
      items.push({
        filename: line.vo,
        speaker: line.speaker,
        day,
        label: line.beatId ? `Hari ${day} · ${line.beatId}` : `Hari ${day}`,
      });
    }
  }

  for (const endingId of ENDING_ORDER) {
    const endingScene = ENDINGS_DATA[endingId];
    if (!endingScene) continue;
    for (const line of endingScene.lines) {
      if (!line.vo || seen.has(line.vo)) continue;
      if (line.speaker !== 'RUI' && line.speaker !== 'HANA') continue;
      seen.add(line.vo);
      items.push({
        filename: line.vo,
        speaker: line.speaker,
        day: 12,
        label: line.beatId
          ? `${endingScene.title} · ${line.beatId}`
          : endingScene.title,
        endingId,
      });
    }
  }

  return items;
}

export const FULL_GALLERY_CATALOG: CGAssetItem[] = buildFullGalleryCatalog();
export const FULL_VO_LIST: VOAssetItem[] = buildFullVOList();

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;

  async function runNext(): Promise<void> {
    while (cursor < items.length) {
      const idx = cursor;
      cursor += 1;
      results[idx] = await worker(items[idx]);
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, items.length) },
    () => runNext()
  );
  await Promise.all(workers);
  return results;
}

/**
 * Probes every CG (`.png`) and VO (`.mp3`) listed in `storyData.ts` using lightweight HEAD requests.
 */
export async function runAssetAudit(): Promise<AssetAuditReport> {
  const cgResults = await mapWithConcurrency(
    FULL_GALLERY_CATALOG,
    12,
    (item) => checkImageAsset(item.filename)
  );
  const voResults = await mapWithConcurrency(FULL_VO_LIST, 12, (item) =>
    checkAudioAsset(item.filename)
  );

  const foundCgs: string[] = [];
  const missingCgs: string[] = [];
  for (const res of cgResults) {
    if (res.exists) foundCgs.push(res.filename);
    else missingCgs.push(res.filename);
  }

  const foundVos: string[] = [];
  const missingVos: string[] = [];
  for (const res of voResults) {
    if (res.exists) foundVos.push(res.filename);
    else missingVos.push(res.filename);
  }

  return {
    checkedAt: new Date().toISOString(),
    cgTotal: Math.max(TOTAL_CG_COUNT, FULL_GALLERY_CATALOG.length),
    cgFound: foundCgs.length,
    cgMissing: missingCgs.length,
    voTotal: Math.max(TOTAL_AUDIO_COUNT, FULL_VO_LIST.length),
    voFound: foundVos.length,
    voMissing: missingVos.length,
    foundCgs,
    missingCgs,
    foundVos,
    missingVos,
  };
}
