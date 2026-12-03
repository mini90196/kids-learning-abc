import type { RewardSticker } from './types';

export const REWARD_STICKERS: RewardSticker[] = [
  { id: 'st-chick', name: '探險小雞', emoji: '🐣', requiredStars: 1, color: '#FECA57', description: '收集 1 顆星星' },
  { id: 'st-bunny', name: '快樂小兔', emoji: '🐰', requiredStars: 5, color: '#FF9FF3', description: '收集 5 顆星星' },
  { id: 'st-puppy', name: '聰明狗狗', emoji: '🐶', requiredStars: 10, color: '#FF9F43', description: '收集 10 顆星星' },
  { id: 'st-panda', name: '功夫熊貓', emoji: '🐼', requiredStars: 18, color: '#48DBFB', description: '收集 18 顆星星' },
  { id: 'st-dino', name: '泡泡恐龍', emoji: '🦕', requiredStars: 26, color: '#1DD1A1', description: '收集 26 顆星星' },
  { id: 'st-unicorn', name: '彩虹獨角獸', emoji: '🦄', requiredStars: 38, color: '#A55EEA', description: '收集 38 顆星星' },
  { id: 'st-rocket', name: '星星火箭', emoji: '🚀', requiredStars: 50, color: '#FF6B6B', description: '收集 50 顆星星' },
  { id: 'st-crown', name: '學習小王者', emoji: '👑', requiredStars: 70, color: '#F7B731', description: '收集 70 顆星星' },
];
