import { motion } from 'framer-motion';
import { Lock, Star } from 'lucide-react';
import type { UserProgress } from '../data/types';
import { ABC_DATA, BOPOMOFO_DATA, REWARD_STICKERS } from '../data';
import { sfx } from '../services/sfx';
import { fireSmallConfetti } from '../services/confetti';
import { audioManager } from '../services/audioManager';

interface RewardAlbumProps {
  progress: UserProgress;
}

export function RewardAlbum({ progress }: RewardAlbumProps) {
  const abcExplored = ABC_DATA.filter((i) => progress.exploredIds.includes(i.id)).length;
  const bpmExplored = BOPOMOFO_DATA.filter((i) => progress.exploredIds.includes(i.id)).length;

  return (
    <div className="flex-1 min-h-0 flex flex-col px-4 sm:px-8 pb-6 pt-1 max-w-5xl w-full mx-auto overflow-y-auto no-scrollbar">
      {/* 頂部成就摘要卡 */}
      <div className="bg-white/95 rounded-[2rem] p-4 sm:p-6 border-4 border-amber-200 toy-card mb-5 grid grid-cols-3 gap-3 text-center">
        <div className="bg-amber-50 rounded-2xl p-3">
          <div className="text-2xl sm:text-3xl font-black text-amber-500 flex items-center justify-center gap-1">
            <Star className="w-6 h-6 fill-amber-400 text-amber-500" />
            <span>{progress.stars}</span>
          </div>
          <div className="text-xs sm:text-sm font-extrabold text-slate-600 mt-0.5">我的星星</div>
        </div>
        <div className="bg-rose-50 rounded-2xl p-3">
          <div className="text-2xl sm:text-3xl font-black text-rose-500">
            {abcExplored} / {ABC_DATA.length}
          </div>
          <div className="text-xs sm:text-sm font-extrabold text-slate-600 mt-0.5">ABC 點讀</div>
        </div>
        <div className="bg-teal-50 rounded-2xl p-3">
          <div className="text-2xl sm:text-3xl font-black text-teal-600">
            {bpmExplored} / {BOPOMOFO_DATA.length}
          </div>
          <div className="text-xs sm:text-sm font-extrabold text-slate-600 mt-0.5">ㄅㄆㄇ 點讀</div>
        </div>
      </div>

      <h2 className="text-2xl sm:text-3xl font-black text-slate-800 mb-3 px-1">我的可愛貼紙冊</h2>

      {/* 貼紙圖鑑網格 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-6">
        {REWARD_STICKERS.map((sticker, idx) => {
          const unlocked = progress.stars >= sticker.requiredStars;
          return (
            <motion.button
              key={sticker.id}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                if (unlocked) {
                  sfx.playStar();
                  fireSmallConfetti();
                  void audioManager.speakText(`${sticker.name}，你真棒！`, 'zh-TW', { rate: 0.95, pitch: 1.18 });
                } else {
                  sfx.playTap();
                }
              }}
              style={unlocked ? { borderColor: sticker.color } : undefined}
              className={`rounded-3xl p-5 border-4 flex flex-col items-center justify-center text-center cursor-pointer ${
                unlocked
                  ? 'bg-white toy-card'
                  : 'bg-slate-100/80 border-slate-200 opacity-75'
              }`}
            >
              <div
                style={unlocked ? { backgroundColor: `${sticker.color}28` } : undefined}
                className={`w-20 h-20 rounded-full flex items-center justify-center text-5xl mb-3 ${
                  unlocked ? '' : 'bg-slate-200 grayscale opacity-60'
                }`}
              >
                {unlocked ? (
                  <span role="img" aria-hidden="true">
                    {sticker.emoji}
                  </span>
                ) : (
                  <Lock className="w-8 h-8 text-slate-400" />
                )}
              </div>
              <div className="font-black text-lg text-slate-800">{sticker.name}</div>
              <div
                className={`text-xs sm:text-sm font-extrabold mt-1 px-2.5 py-0.5 rounded-full ${
                  unlocked ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-500'
                }`}
              >
                {unlocked ? '已收集！點我慶祝' : `需要 ${sticker.requiredStars} 顆星星`}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
