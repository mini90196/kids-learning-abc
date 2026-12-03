import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Grid2X2, Star, Volume2 } from 'lucide-react';
import type { BopomofoGroup, LearningItem, SubjectType } from '../data/types';
import { BOPOMOFO_GROUP_LABELS, getItemsBySubject } from '../data';
import { audioManager } from '../services/audioManager';
import { sfx } from '../services/sfx';
import { BouncyButton } from '../components/BouncyButton';
import { WordIllustration } from '../components/WordIllustration';

interface ExplorePageProps {
  subject: SubjectType;
  exploredIds: string[];
  onMarkExplored: (itemId: string) => void;
}

type CaseMode = 'both' | 'upper' | 'lower';
type GroupFilter = 'all' | BopomofoGroup;

export function ExplorePage({ subject, exploredIds, onMarkExplored }: ExplorePageProps) {
  const allItems = useMemo(() => getItemsBySubject(subject), [subject]);
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('all');
  const [caseMode, setCaseMode] = useState<CaseMode>('both');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [bounceKey, setBounceKey] = useState(0);
  const touchStartX = useRef<number | null>(null);

  // 切換 ABC / ㄅㄆㄇ 時重置選取與分組
  useEffect(() => {
    setSelectedIndex(null);
    setGroupFilter('all');
    audioManager.stopAll();
  }, [subject]);

  const filteredItems = useMemo(() => {
    if (subject === 'abc' || groupFilter === 'all') return allItems;
    return allItems.filter((item) => item.group === groupFilter);
  }, [allItems, groupFilter, subject]);

  const activeItem: LearningItem | null =
    selectedIndex !== null && filteredItems[selectedIndex] ? filteredItems[selectedIndex] : null;

  const formatSymbol = (item: LearningItem) => {
    if (item.subject !== 'abc') return item.symbol;
    if (caseMode === 'upper') return item.symbol;
    if (caseMode === 'lower') return item.secondarySymbol ?? item.symbol.toLowerCase();
    return `${item.symbol}${item.secondarySymbol ?? ''}`;
  };

  const openCard = (index: number) => {
    const item = filteredItems[index];
    if (!item) return;
    setSelectedIndex(index);
    setBounceKey((k) => k + 1);
    onMarkExplored(item.id);
    void audioManager.speakItem(item);
  };

  const stepCard = (delta: number) => {
    if (selectedIndex === null || filteredItems.length === 0) return;
    const nextIdx = (selectedIndex + delta + filteredItems.length) % filteredItems.length;
    const nextItem = filteredItems[nextIdx];
    setSelectedIndex(nextIdx);
    setBounceKey((k) => k + 1);
    onMarkExplored(nextItem.id);
    void audioManager.speakItem(nextItem);
  };

  const handleTapBigSymbol = () => {
    if (!activeItem) return;
    setBounceKey((k) => k + 1);
    sfx.playTap();
    onMarkExplored(activeItem.id);
    void audioManager.speakItem(activeItem);
  };

  const handleTapWord = () => {
    if (!activeItem) return;
    sfx.playStar();
    void audioManager.speakWord(activeItem);
  };

  // 支援鍵盤左右方向鍵切卡與空白鍵重聽
  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') stepCard(-1);
      else if (e.key === 'ArrowRight') stepCard(1);
      else if (e.key === 'Escape') {
        audioManager.stopAll();
        setSelectedIndex(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="flex-1 min-h-0 flex flex-col w-full max-w-5xl mx-auto px-3 sm:px-6 pb-4 overflow-hidden">
      {/* 頂部篩選／大小寫切換工具列 */}
      <div className="shrink-0 flex items-center justify-between gap-2 mb-3 flex-wrap">
        {subject === 'bopomofo' ? (
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-1">
            {(Object.keys(BOPOMOFO_GROUP_LABELS) as GroupFilter[]).map((key) => {
              const info = BOPOMOFO_GROUP_LABELS[key];
              const active = groupFilter === key;
              return (
                <BouncyButton
                  key={key}
                  onClick={() => {
                    setGroupFilter(key);
                    setSelectedIndex(null);
                  }}
                  style={active ? { backgroundColor: info.color } : undefined}
                  className={`px-3.5 sm:px-4 h-11 rounded-2xl font-black text-sm sm:text-base whitespace-nowrap border-2 transition-colors ${
                    active
                      ? 'text-white border-white shadow-sm'
                      : 'bg-white/90 text-slate-600 border-slate-200'
                  }`}
                >
                  {info.label}
                </BouncyButton>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-1.5 sm:gap-2 py-1">
            {(
              [
                { id: 'both', label: 'Aa 大小寫' },
                { id: 'upper', label: 'ABC 大寫' },
                { id: 'lower', label: 'abc 小寫' },
              ] as const
            ).map((opt) => (
              <BouncyButton
                key={opt.id}
                onClick={() => setCaseMode(opt.id)}
                className={`px-3.5 sm:px-4 h-11 rounded-2xl font-black text-sm sm:text-base border-2 ${
                  caseMode === opt.id
                    ? 'bg-rose-500 text-white border-white shadow-sm'
                    : 'bg-white/90 text-slate-600 border-slate-200'
                }`}
              >
                {opt.label}
              </BouncyButton>
            ))}
          </div>
        )}

        {activeItem && (
          <BouncyButton
            onClick={() => {
              audioManager.stopAll();
              setSelectedIndex(null);
            }}
            className="h-11 px-4 rounded-2xl bg-white border-2 border-slate-200 font-black text-slate-700 flex items-center gap-1.5 shadow-xs"
          >
            <Grid2X2 className="w-5 h-5 text-amber-500" />
            <span>全部字卡</span>
          </BouncyButton>
        )}
      </div>

      {/* 主內容：積木總覽牆 或 超大點讀字卡 */}
      <AnimatePresence mode="wait">
        {!activeItem ? (
          <motion.div
            key="grid"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="flex-1 min-h-0 overflow-y-auto no-scrollbar pb-6 pt-1"
          >
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 sm:gap-4 px-1">
              {filteredItems.map((item, idx) => {
                const isExplored = exploredIds.includes(item.id);
                return (
                  <BouncyButton
                    key={item.id}
                    onClick={() => openCard(idx)}
                    style={{ backgroundColor: item.color }}
                    className="relative aspect-square rounded-3xl border-4 border-white toy-card flex flex-col items-center justify-center p-2 text-white overflow-hidden"
                  >
                    {/* 已探索星星角標 */}
                    {isExplored && (
                      <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/95 flex items-center justify-center shadow-xs">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                      </div>
                    )}
                    {/* 右下小圖案提示 */}
                    <span
                      className="absolute bottom-1.5 left-2 text-lg sm:text-xl opacity-90 select-none"
                      aria-hidden="true"
                    >
                      {item.emoji}
                    </span>

                    <span
                      className={`font-black drop-shadow-xs leading-none ${
                        item.subject === 'abc' && caseMode === 'both'
                          ? 'text-4xl sm:text-5xl'
                          : 'text-5xl sm:text-6xl'
                      }`}
                    >
                      {formatSymbol(item)}
                    </span>
                  </BouncyButton>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="flashcard"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const diff = endX - touchStartX.current;
              touchStartX.current = null;
              if (diff > 55) stepCard(-1);
              if (diff < -55) stepCard(1);
            }}
            className="flex-1 min-h-0 flex items-center justify-center gap-2 sm:gap-5 pb-2"
          >
            {/* 上一張按鈕 */}
            <BouncyButton
              onClick={() => stepCard(-1)}
              aria-label="上一個"
              className="w-14 h-14 sm:w-18 sm:h-18 rounded-full bg-white border-4 border-amber-200 toy-btn flex items-center justify-center text-amber-600 shrink-0"
            >
              <ChevronLeft className="w-8 h-8 sm:w-10 sm:h-10" strokeWidth={3} />
            </BouncyButton>

            {/* 中央超大互動字卡 */}
            <div className="flex-1 max-w-lg h-full max-h-[540px] flex flex-col gap-3 sm:gap-4 justify-center">
              {/* 上半：超大符號點讀區 */}
              <motion.button
                key={`${activeItem.id}-${bounceKey}`}
                type="button"
                initial={{ scale: 0.92 }}
                animate={{ scale: [0.92, 1.05, 1] }}
                transition={{ duration: 0.38, ease: 'easeOut' }}
                whileTap={{ scale: 0.94 }}
                onClick={handleTapBigSymbol}
                style={{ backgroundColor: activeItem.color }}
                className="flex-1 min-h-[210px] rounded-[2.4rem] border-4 border-white toy-card flex flex-col items-center justify-center relative overflow-hidden cursor-pointer p-4"
              >
                <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-white/15 pointer-events-none" />
                <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-white/15 pointer-events-none" />

                <div className="absolute top-4 right-4 bg-white/25 text-white px-3 py-1 rounded-full font-extrabold text-sm flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4" />
                  <span>點我發音</span>
                </div>

                <div className="absolute top-4 left-4 bg-black/15 text-white px-3 py-1 rounded-full font-extrabold text-sm">
                  {(selectedIndex ?? 0) + 1} / {filteredItems.length}
                </div>

                <span
                  className={`font-black text-white drop-shadow-md leading-none select-none ${
                    activeItem.subject === 'abc' && caseMode === 'both'
                      ? 'text-[6.2rem] sm:text-[8rem]'
                      : 'text-[7.5rem] sm:text-[9.5rem]'
                  }`}
                >
                  {formatSymbol(activeItem)}
                </span>
              </motion.button>

              {/* 下半：可愛圖案例字點讀卡 */}
              <BouncyButton
                onClick={handleTapWord}
                playTapSound={false}
                className="bg-white rounded-[2rem] p-4 sm:p-5 border-4 border-white toy-card flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <WordIllustration
                    emoji={activeItem.emoji}
                    color={activeItem.color}
                    softBg={activeItem.softBg}
                    size="md"
                    animated
                  />
                  <div className="text-left">
                    <div className="text-2xl sm:text-3xl font-black text-slate-800">{activeItem.word}</div>
                    {activeItem.wordMeaning && (
                      <div className="text-base sm:text-lg font-bold text-slate-500">{activeItem.wordMeaning}</div>
                    )}
                    {!activeItem.wordMeaning && (
                      <div className="text-sm sm:text-base font-bold text-slate-400">點一下聽詞彙發音</div>
                    )}
                  </div>
                </div>
                <div
                  style={{ backgroundColor: activeItem.color }}
                  className="w-14 h-14 rounded-2xl text-white flex items-center justify-center shadow-sm shrink-0"
                >
                  <Volume2 className="w-7 h-7" strokeWidth={2.8} />
                </div>
              </BouncyButton>
            </div>

            {/* 下一張按鈕 */}
            <BouncyButton
              onClick={() => stepCard(1)}
              aria-label="下一個"
              className="w-14 h-14 sm:w-18 sm:h-18 rounded-full bg-white border-4 border-amber-200 toy-btn flex items-center justify-center text-amber-600 shrink-0"
            >
              <ChevronRight className="w-8 h-8 sm:w-10 sm:h-10" strokeWidth={3} />
            </BouncyButton>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
