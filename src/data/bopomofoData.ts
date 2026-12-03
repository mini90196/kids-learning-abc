import type { LearningItem } from './types';

// 37 個台灣標準注音符號，依聲母(21)、介音(3)、韻母(13)分組
// audioUrl 使用中華民國教育部《國語注音符號手冊》官方真人錄音檔（CC BY 4.0）
// speechText 作為極端環境無音檔時的備援
export const BOPOMOFO_DATA: LearningItem[] = [
  // === 聲母 (21) ===
  { id: 'bpm-1', subject: 'bopomofo', symbol: 'ㄅ', group: 'consonant', speechText: '玻', lang: 'zh-TW', word: '斑馬', audioUrl: '/audio/bopomofo/b.m4a', color: '#FF6B6B', softBg: '#FFE5E5', emoji: '🦓' },
  { id: 'bpm-2', subject: 'bopomofo', symbol: 'ㄆ', group: 'consonant', speechText: '坡', lang: 'zh-TW', word: '葡萄', audioUrl: '/audio/bopomofo/p.m4a', color: '#FF8E53', softBg: '#FFECE0', emoji: '🍇' },
  { id: 'bpm-3', subject: 'bopomofo', symbol: 'ㄇ', group: 'consonant', speechText: '摸', lang: 'zh-TW', word: '貓咪', audioUrl: '/audio/bopomofo/m.m4a', color: '#FFA502', softBg: '#FFF2D6', emoji: '🐱' },
  { id: 'bpm-4', subject: 'bopomofo', symbol: 'ㄈ', group: 'consonant', speechText: '佛', lang: 'zh-TW', word: '飛機', audioUrl: '/audio/bopomofo/f.m4a', color: '#F7B731', softBg: '#FEF5DA', emoji: '✈️' },

  { id: 'bpm-5', subject: 'bopomofo', symbol: 'ㄉ', group: 'consonant', speechText: '得', lang: 'zh-TW', word: '大象', audioUrl: '/audio/bopomofo/d.m4a', color: '#26DE81', softBg: '#DFFAEF', emoji: '🐘' },
  { id: 'bpm-6', subject: 'bopomofo', symbol: 'ㄊ', group: 'consonant', speechText: '特', lang: 'zh-TW', word: '兔子', audioUrl: '/audio/bopomofo/t.m4a', color: '#20BF6B', softBg: '#DFF7EA', emoji: '🐰' },
  { id: 'bpm-7', subject: 'bopomofo', symbol: 'ㄋ', group: 'consonant', speechText: '呢', lang: 'zh-TW', word: '牛奶', audioUrl: '/audio/bopomofo/n.m4a', color: '#0FB9B1', softBg: '#DCF7F5', emoji: '🥛' },
  { id: 'bpm-8', subject: 'bopomofo', symbol: 'ㄌ', group: 'consonant', speechText: '勒', lang: 'zh-TW', word: '老虎', audioUrl: '/audio/bopomofo/l.m4a', color: '#2BCBBA', softBg: '#E0F9F6', emoji: '🐯' },

  { id: 'bpm-9', subject: 'bopomofo', symbol: 'ㄍ', group: 'consonant', speechText: '哥', lang: 'zh-TW', word: '狗狗', audioUrl: '/audio/bopomofo/g.m4a', color: '#45AAF2', softBg: '#E1F3FE', emoji: '🐶' },
  { id: 'bpm-10', subject: 'bopomofo', symbol: 'ㄎ', group: 'consonant', speechText: '科', lang: 'zh-TW', word: '恐龍', audioUrl: '/audio/bopomofo/k.m4a', color: '#2D98DA', softBg: '#E0F0FB', emoji: '🦕' },
  { id: 'bpm-11', subject: 'bopomofo', symbol: 'ㄏ', group: 'consonant', speechText: '喝', lang: 'zh-TW', word: '猴子', audioUrl: '/audio/bopomofo/h.m4a', color: '#4B7BEC', softBg: '#E4ECFD', emoji: '🐵' },

  { id: 'bpm-12', subject: 'bopomofo', symbol: 'ㄐ', group: 'consonant', speechText: '基', lang: 'zh-TW', word: '機器人', audioUrl: '/audio/bopomofo/j.m4a', color: '#8854D0', softBg: '#EFE7FA', emoji: '🤖' },
  { id: 'bpm-13', subject: 'bopomofo', symbol: 'ㄑ', group: 'consonant', speechText: '七', lang: 'zh-TW', word: '企鵝', audioUrl: '/audio/bopomofo/q.m4a', color: '#A55EEA', softBg: '#F2E7FD', emoji: '🐧' },
  { id: 'bpm-14', subject: 'bopomofo', symbol: 'ㄒ', group: 'consonant', speechText: '西', lang: 'zh-TW', word: '西瓜', audioUrl: '/audio/bopomofo/x.m4a', color: '#D946EF', softBg: '#FAE5FD', emoji: '🍉' },

  { id: 'bpm-15', subject: 'bopomofo', symbol: 'ㄓ', group: 'consonant', speechText: '知', lang: 'zh-TW', word: '豬豬', audioUrl: '/audio/bopomofo/zh.m4a', color: '#EC4899', softBg: '#FCE3F0', emoji: '🐷' },
  { id: 'bpm-16', subject: 'bopomofo', symbol: 'ㄔ', group: 'consonant', speechText: '吃', lang: 'zh-TW', word: '車車', audioUrl: '/audio/bopomofo/ch.m4a', color: '#F43F5E', softBg: '#FFE2E7', emoji: '🚗' },
  { id: 'bpm-17', subject: 'bopomofo', symbol: 'ㄕ', group: 'consonant', speechText: '詩', lang: 'zh-TW', word: '獅子', audioUrl: '/audio/bopomofo/sh.m4a', color: '#FB7185', softBg: '#FFE6EA', emoji: '🦁' },
  { id: 'bpm-18', subject: 'bopomofo', symbol: 'ㄖ', group: 'consonant', speechText: '日', lang: 'zh-TW', word: '熱氣球', audioUrl: '/audio/bopomofo/r.m4a', color: '#F97316', softBg: '#FFEDD5', emoji: '🎈' },

  { id: 'bpm-19', subject: 'bopomofo', symbol: 'ㄗ', group: 'consonant', speechText: '資', lang: 'zh-TW', word: '粽子', audioUrl: '/audio/bopomofo/z.m4a', color: '#10B981', softBg: '#DDF7EE', emoji: '🍙' },
  { id: 'bpm-20', subject: 'bopomofo', symbol: 'ㄘ', group: 'consonant', speechText: '雌', lang: 'zh-TW', word: '草莓', audioUrl: '/audio/bopomofo/c.m4a', color: '#EF4444', softBg: '#FEE2E2', emoji: '🍓' },
  { id: 'bpm-21', subject: 'bopomofo', symbol: 'ㄙ', group: 'consonant', speechText: '思', lang: 'zh-TW', word: '松鼠', audioUrl: '/audio/bopomofo/s.m4a', color: '#D97706', softBg: '#FEF3C7', emoji: '🐿️' },

  // === 介音 (3) ===
  { id: 'bpm-22', subject: 'bopomofo', symbol: 'ㄧ', group: 'medial', speechText: '衣', lang: 'zh-TW', word: '衣服', audioUrl: '/audio/bopomofo/i.m4a', color: '#0EA5E9', softBg: '#E0F2FE', emoji: '👕' },
  { id: 'bpm-23', subject: 'bopomofo', symbol: 'ㄨ', group: 'medial', speechText: '烏', lang: 'zh-TW', word: '烏龜', audioUrl: '/audio/bopomofo/u.m4a', color: '#14B8A6', softBg: '#CCFBF1', emoji: '🐢' },
  { id: 'bpm-24', subject: 'bopomofo', symbol: 'ㄩ', group: 'medial', speechText: '淤', lang: 'zh-TW', word: '雨傘', audioUrl: '/audio/bopomofo/v.m4a', color: '#6366F1', softBg: '#E0E7FF', emoji: '☂️' },

  // === 韻母 (13) ===
  { id: 'bpm-25', subject: 'bopomofo', symbol: 'ㄚ', group: 'vowel', speechText: '阿', lang: 'zh-TW', word: '鴨子', audioUrl: '/audio/bopomofo/a.m4a', color: '#F59E0B', softBg: '#FEF3C7', emoji: '🦆' },
  { id: 'bpm-26', subject: 'bopomofo', symbol: 'ㄛ', group: 'vowel', speechText: '喔', lang: 'zh-TW', word: '公雞喔喔', audioUrl: '/audio/bopomofo/o.m4a', color: '#EA580C', softBg: '#FFEDD5', emoji: '🐓' },
  { id: 'bpm-27', subject: 'bopomofo', symbol: 'ㄜ', group: 'vowel', speechText: '婀', lang: 'zh-TW', word: '天鵝', audioUrl: '/audio/bopomofo/e.m4a', color: '#0284C7', softBg: '#E0F2FE', emoji: '🦢' },
  { id: 'bpm-28', subject: 'bopomofo', symbol: 'ㄝ', group: 'vowel', speechText: '耶', lang: 'zh-TW', word: '葉子', audioUrl: '/audio/bopomofo/eh.m4a', color: '#16A34A', softBg: '#DCFCE7', emoji: '🍃' },

  { id: 'bpm-29', subject: 'bopomofo', symbol: 'ㄞ', group: 'vowel', speechText: '哀', lang: 'zh-TW', word: '愛心', audioUrl: '/audio/bopomofo/ai.m4a', color: '#E11D48', softBg: '#FFE4E6', emoji: '❤️' },
  { id: 'bpm-30', subject: 'bopomofo', symbol: 'ㄟ', group: 'vowel', speechText: '欸', lang: 'zh-TW', word: '杯子', audioUrl: '/audio/bopomofo/ei.m4a', color: '#2563EB', softBg: '#DBEAFE', emoji: '🥤' },
  { id: 'bpm-31', subject: 'bopomofo', symbol: 'ㄠ', group: 'vowel', speechText: '凹', lang: 'zh-TW', word: '桃子', audioUrl: '/audio/bopomofo/ao.m4a', color: '#F472B6', softBg: '#FCE7F3', emoji: '🍑' },
  { id: 'bpm-32', subject: 'bopomofo', symbol: 'ㄡ', group: 'vowel', speechText: '歐', lang: 'zh-TW', word: '海鷗', audioUrl: '/audio/bopomofo/ou.m4a', color: '#0891B2', softBg: '#CFFAFE', emoji: '🕊️' },

  { id: 'bpm-33', subject: 'bopomofo', symbol: 'ㄢ', group: 'vowel', speechText: '安', lang: 'zh-TW', word: '漢堡', audioUrl: '/audio/bopomofo/an.m4a', color: '#CA8A04', softBg: '#FEF9C3', emoji: '🍔' },
  { id: 'bpm-34', subject: 'bopomofo', symbol: 'ㄣ', group: 'vowel', speechText: '恩', lang: 'zh-TW', word: '森林', audioUrl: '/audio/bopomofo/en.m4a', color: '#15803D', softBg: '#DCFCE7', emoji: '🌲' },
  { id: 'bpm-35', subject: 'bopomofo', symbol: 'ㄤ', group: 'vowel', speechText: '昂', lang: 'zh-TW', word: '糖果', audioUrl: '/audio/bopomofo/ang.m4a', color: '#DB2777', softBg: '#FCE7F3', emoji: '🍬' },
  { id: 'bpm-36', subject: 'bopomofo', symbol: 'ㄥ', group: 'vowel', speechText: '嗡', lang: 'zh-TW', word: '蜜蜂', audioUrl: '/audio/bopomofo/eng.m4a', color: '#EAB308', softBg: '#FEF9C3', emoji: '🐝' },
  { id: 'bpm-37', subject: 'bopomofo', symbol: 'ㄦ', group: 'vowel', speechText: '兒', lang: 'zh-TW', word: '耳朵', audioUrl: '/audio/bopomofo/er.m4a', color: '#7C3AED', softBg: '#EDE9FE', emoji: '👂' },
];

export const BOPOMOFO_GROUP_LABELS = {
  all: { label: '全部 37', color: '#FF6B6B' },
  consonant: { label: '聲母 ㄅ~ㄙ', color: '#FF9F43' },
  medial: { label: '介音 ㄧㄨㄩ', color: '#0EA5E9' },
  vowel: { label: '韻母 ㄚ~ㄦ', color: '#10B981' },
} as const;
