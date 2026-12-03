export type SubjectType = 'abc' | 'bopomofo';

export type AppRoute = 'home' | 'mode-hub' | 'explore' | 'listen-find' | 'bubble-pop' | 'match-connect' | 'rewards';

export type BopomofoGroup = 'consonant' | 'medial' | 'vowel';

export interface LearningItem {
  id: string;
  subject: SubjectType;
  symbol: string;            // 顯示主符號，如 "A" 或 "ㄅ"
  secondarySymbol?: string;  // 小寫字母，如 "a"
  group?: BopomofoGroup;     // 注音分組：聲母 / 介音 / 韻母
  speechText: string;        // 傳給 Web Speech API 的實際發音文字
  wordSpeechText?: string;   // 例字朗讀文字（若與 word 不同時使用）
  lang: 'en-US' | 'zh-TW';
  word: string;              // 代表單字或生活詞彙
  wordMeaning?: string;      // 英文例字的中文輔助
  audioUrl?: string;         // 選用：未來放入 public/audio/ 的自訂錄音檔
  wordAudioUrl?: string;     // 選用：例字自訂錄音檔
  color: string;             // 主卡片色（HEX）
  softBg: string;            // 淺色背景（HEX）
  emoji: string;             // 可愛代表圖案
}

export interface RewardSticker {
  id: string;
  name: string;
  emoji: string;
  requiredStars: number;
  color: string;
  description: string;
}

export interface AppSettings {
  soundEnabled: boolean;
  speechRate: number;        // 0.65 ~ 1.15, default 0.85
  showBubbleHint: boolean;   // 戳泡泡模式是否顯示目標符號提示
  showUppercaseOnly: boolean;
}

export interface UserProgress {
  stars: number;
  exploredIds: string[];     // 已點讀探索過的 item.id
  gamesCompleted: number;
  bestStreak: number;
}
