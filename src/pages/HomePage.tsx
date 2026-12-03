import { motion } from 'framer-motion';
import { Sparkles, Star } from 'lucide-react';
import type { SubjectType, UserProgress } from '../data/types';
import { REWARD_STICKERS } from '../data';
import { BouncyButton } from '../components/BouncyButton';
import { audioManager } from '../services/audioManager';

interface HomePageProps {
  progress: UserProgress;
  onSelectSubject: (subject: SubjectType) => void;
  onOpenRewards: () => void;
}

export function HomePage({ progress, onSelectSubject, onOpenRewards }: HomePageProps) {
  const nextSticker =
    REWARD_STICKERS.find((s) => s.requiredStars > progress.stars) ?? REWARD_STICKERS[REWARD_STICKERS.length - 1];
  const unlockedCount = REWARD_STICKERS.filter((s) => progress.stars >= s.requiredStars).length;

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-between px-4 sm:px-8 py-3 sm:py-6 max-w-5xl w-full mx-auto overflow-y-auto no-scrollbar">
      {/* 標題區 */}
      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mt-1 sm:mt-2"
      >
        <div className="inline-flex items-center gap-2 bg-white/90 px-4 py-1.5 rounded-full border-2 border-amber-200 shadow-xs mb-2">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span className="text-sm sm:text-base font-bold text-amber-700">點一點、聽一聽、一起玩！</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-800 tracking-tight">
          今天想玩什麼呢？
        </h1>
      </motion.div>

      {/* 兩大核心學習入口卡片 */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-7 my-4 sm:my-6">
        {/* ABC 英文樂園 */}
        <BouncyButton
          onClick={() => {
            void audioManager.playAudioSequence(
              ['/audio/abc/a.m4a', '/audio/abc/b.m4a', '/audio/abc/c.m4a'],
              90,
            );
            onSelectSubject('abc');
          }}
          className="group relative rounded-[2.2rem] bg-gradient-to-br from-[#FF7B7B] via-[#FF6B6B] to-[#FF9F43] p-6 sm:p-8 border-4 border-white toy-card text-left overflow-hidden min-h-[210px] sm:min-h-[270px] flex flex-col justify-between"
        >
          {/* 裝飾圓圈 */}
          <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-white/20 pointer-events-none" />
          <div className="absolute -left-6 -bottom-10 w-28 h-28 rounded-full bg-white/15 pointer-events-none" />

          <div className="flex items-start justify-between relative z-10">
            <div className="flex items-center gap-2">
              {['A', 'B', 'C'].map((letter, idx) => (
                <motion.span
                  key={letter}
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 2, delay: idx * 0.25, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white text-rose-500 font-black text-3xl sm:text-4xl flex items-center justify-center shadow-md"
                >
                  {letter}
                </motion.span>
              ))}
            </div>
            <span className="text-5xl sm:text-6xl drop-shadow-sm select-none" aria-hidden="true">
              🍎
            </span>
          </div>

          <div className="relative z-10 mt-6">
            <div className="text-2xl sm:text-3xl font-black text-white drop-shadow-xs">ABC 英文樂園</div>
            <div className="text-white/95 font-bold text-base sm:text-lg mt-1">
              26 個字母點讀・找字・戳泡泡
            </div>
          </div>
        </BouncyButton>

        {/* ㄅㄆㄇ 注音樂園 */}
        <BouncyButton
          onClick={() => {
            void audioManager.playAudioSequence([
              '/audio/bopomofo/b.m4a',
              '/audio/bopomofo/p.m4a',
              '/audio/bopomofo/m.m4a',
            ]);
            onSelectSubject('bopomofo');
          }}
          className="group relative rounded-[2.2rem] bg-gradient-to-br from-[#38D9C0] via-[#26C6DA] to-[#4B7BEC] p-6 sm:p-8 border-4 border-white toy-card text-left overflow-hidden min-h-[210px] sm:min-h-[270px] flex flex-col justify-between"
        >
          <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-white/20 pointer-events-none" />
          <div className="absolute -left-6 -bottom-10 w-28 h-28 rounded-full bg-white/15 pointer-events-none" />

          <div className="flex items-start justify-between relative z-10">
            <div className="flex items-center gap-2">
              {['ㄅ', 'ㄆ', 'ㄇ'].map((sym, idx) => (
                <motion.span
                  key={sym}
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 2, delay: idx * 0.25 + 0.15, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white text-teal-600 font-black text-3xl sm:text-4xl flex items-center justify-center shadow-md"
                >
                  {sym}
                </motion.span>
              ))}
            </div>
            <span className="text-5xl sm:text-6xl drop-shadow-sm select-none" aria-hidden="true">
              🦓
            </span>
          </div>

          <div className="relative z-10 mt-6">
            <div className="text-2xl sm:text-3xl font-black text-white drop-shadow-xs">ㄅㄆㄇ 注音樂園</div>
            <div className="text-white/95 font-bold text-base sm:text-lg mt-1">
              37 個注音發音・聽音找字・泡泡派對
            </div>
          </div>
        </BouncyButton>
      </div>

      {/* 底部星星貼紙冊快捷列 */}
      <BouncyButton
        onClick={onOpenRewards}
        className="w-full max-w-xl bg-white/95 rounded-3xl p-4 sm:px-6 border-4 border-amber-200 toy-card flex items-center justify-between gap-4 mb-2"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center text-3xl shrink-0">
            {nextSticker.emoji}
          </div>
          <div className="text-left">
            <div className="font-black text-lg text-slate-800 flex items-center gap-1.5">
              <span>我的貼紙冊</span>
              <span className="text-xs font-extrabold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                {unlockedCount} / {REWARD_STICKERS.length}
              </span>
            </div>
            <div className="text-sm font-bold text-slate-500">
              {progress.stars >= nextSticker.requiredStars
                ? '全部貼紙收集完成！你太棒了！'
                : `再收集 ${nextSticker.requiredStars - progress.stars} 顆星星解鎖「${nextSticker.name}」`}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 bg-amber-400 text-white font-black px-3.5 py-2 rounded-2xl shrink-0">
          <Star className="w-5 h-5 fill-white" />
          <span>{progress.stars}</span>
        </div>
      </BouncyButton>
    </div>
  );
}
