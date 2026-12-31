export type SpeakerId = 'RUI' | 'HANA' | 'KAMU' | 'SUARA_HATI' | 'NARATOR';

export interface RouteEffectDelta {
  BOND_Rui?: number;
  BOND_Hana?: number;
  RED_FLAG?: number;
  COMMIT_Rui?: boolean;
  COMMIT_Hana?: boolean;
  doublePromise?: boolean;
}

export interface VNChoiceOption {
  key: 'A' | 'B' | 'C';
  text: string;
  effect: RouteEffectDelta;
  nextLineId?: string;
}

export interface VNDialogueLine {
  id: string;
  beatId?: string;
  speaker: SpeakerId;
  text: string;
  cg?: string;
  /** Audio filename under `/assets/audio/` — strictly for RUI and HANA VO */
  vo?: string;
  /** Optional branching choices presented at this line */
  choices?: VNChoiceOption[];
  /** Explicit next line id; defaults to next sequential line */
  nextLineId?: string;
  /** If true, this line ends the scene */
  endScene?: boolean;
  /** Optional route effect applied upon reaching the line */
  effect?: RouteEffectDelta;
}

export interface DayStoryScene {
  day: number;
  title: string;
  branchLabel?: string;
  lines: VNDialogueLine[];
}

export interface VNLogEntry {
  id: string;
  speaker: SpeakerId;
  text: string;
  choiceTaken?: {
    key: 'A' | 'B' | 'C';
    text: string;
  };
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'rui' | 'hana' | 'danger' | 'commit' | 'neutral';
}

export interface AudioSettings {
  bgmVolume: number; // 0 to 1
  voVolume: number; // 0 to 1
}
