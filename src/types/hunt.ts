export type HuntPhase = 'GATEWAY' | 'MAP' | 'FINALE';

export type ClueId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export interface LegendaryKeyMeta {
  index: number; // 1..9
  roman: string; // I..IX
  name: string; // Unique key name (e.g., "Noor Key")
  title: string; // Epithet (e.g., "Key of Dawn")
  clueId: ClueId;
  gemColor: string;
  whisper: string;
}

export interface VideoReelConfig {
  id: string;
  clueId: ClueId;
  title: string;
  subtitle: string;
  durationLabel: string;
  customUrl: string; // Optional YouTube URL, direct MP4 URL, or local object URL
  scriptLines: string[]; // Used by the built-in interactive Keepsake Film Reel renderer
  accentColor: string;
  posterImage: string;
}

export interface VoucherItem {
  id: string;
  title: string;
  description: string;
  code: string;
  unlockedAtClue: ClueId;
}

export interface ShayariItem {
  id: string;
  category: 'Janamdin Dua' | 'Sachchi Dosti' | 'Khazana & Yaadein';
  hinglish: string;
  hindi: string;
}

export interface ClueMeta {
  id: ClueId;
  chapter: string;
  act: 'Act I · Palace Gates' | 'Act II · Enchanted Chambers' | 'Act III · Thriller Sanctum';
  title: string;
  mechanicLabel: string;
  mapX: number; // Percentage X on the treasure map (0-100)
  mapY: number; // Percentage Y on the treasure map (0-100)
  wishHeadline: string;
  wishBody: string;
  shayariHinglish: string;
  shayariHindi: string;
  rewardSummary: string;
  hasVideo?: boolean;
  videoId?: string;
  keyIndex?: number; // 1..9 if this level forges one of the 9 unique keys
  keyName?: string;
  keySubtitle?: string;
  keyColor?: string;
}

export interface HuntConfig {
  senderName: string;
  defaultFriendName: string;
  ownerPin: string;
  birthdayTargetIso: string; // Target ISO timestamp for the countdown
  celebrationLiveNow: boolean; // If true, countdown shows celebration live or short next-milestone countdown
  riddleQuestion: string;
  riddleAnswer: string;
  riddleHints: [string, string, string];
  cryptexCode: string; // 3 uppercase letters, e.g. "JOY"
  cryptexClues: [string, string, string];
  personalLetter: string;
  customShayari: string;
  reasonsList: string[];
  videos: VideoReelConfig[];
  vouchers: VoucherItem[];
  finaleVideoUrl: string; // Google Drive link, YouTube URL, or direct MP4 shown alongside the 3D Royal Farmaan at the end
  customVoiceNoteUrl?: string;
}

export interface SealedWish {
  id: string;
  text: string;
  createdAt: string;
}

export interface HuntProgress {
  recipientName: string;
  phase: HuntPhase;
  completedClues: ClueId[];
  claimedVouchers: string[];
  sealedWishes: SealedWish[];
  openedEnvelopes: string[];
  wheelWins: string[];
  quizTitle: string | null;
  goldCoins: number;
  flippedBlessings: string[];
  soundEnabled: boolean;
  startedAt: string | null;
}
