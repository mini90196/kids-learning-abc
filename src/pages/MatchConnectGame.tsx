import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, RotateCcw, Sparkles, Star, Trophy } from 'lucide-react';
import type { LearningItem, SubjectType } from '../data/types';
import { getItemsBySubject } from '../data';
import { audioManager } from '../services/audioManager';
import { sfx } from '../services/sfx';
import { firePartyConfetti, fireSmallConfetti } from '../services/confetti';
import { BouncyButton } from '../components/BouncyButton';

interface MatchConnectGameProps {
  subject: SubjectType;
  onEarnStars: (count: number) => void;
  onCompleteGame: (bonusStars: number) => void;
  onBackToHub: () => void;
}

type MatchVariant = 'picture' | 'symbol';

interface Point {
  x: number;
  y: number;
}

interface ConnectionLine {
  itemId: string;
  color: string;
  start: Point;
  end: Point;
}

interface ActiveDrag {
  side: 'left' | 'right';
  item: LearningItem;
  start: Point;
  current: Point;
}

const PAIR_COUNT = 4;

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildRound(pool: LearningItem[]): { leftItems: LearningItem[]; rightItems: LearningItem[] } {
  const chosen = shuffleArray(pool).slice(0, PAIR_COUNT);
  let right = shuffleArray(chosen);
  // 盡量避免右欄順序與左欄完全相同，增加連連看樂趣
  if (right.every((item, idx) => item.id === chosen[idx].id) && right.length > 1) {
    right = [...right.slice(1), right[0]];
  }
  return { leftItems: chosen, rightItems: right };
}

function buildCurvePath(start: Point, end: Point): string {
  const dx = Math.abs(end.x - start.x);
  const offset = Math.max(48, dx * 0.45);
  const c1x = start.x < end.x ? start.x + offset : start.x - offset;
  const c2x = start.x < end.x ? end.x - offset : end.x + offset;
  return `M ${start.x} ${start.y} C ${c1x} ${start.y}, ${c2x} ${end.y}, ${end.x} ${end.y}`;
}

export function MatchConnectGame({
  subject,
  onEarnStars,
  onCompleteGame,
  onBackToHub,
}: MatchConnectGameProps) {
  const pool = useMemo(() => getItemsBySubject(subject), [subject]);

  // ABC 預設大小寫配對（可切換圖案配對）；ㄅㄆㄇ 預設圖案詞彙配對（可切換相同符號配對）
  const [variant, setVariant] = useState<MatchVariant>(() => (subject === 'abc' ? 'symbol' : 'picture'));
  const [{ leftItems, rightItems }, setRound] = useState(() => buildRound(pool));
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [selected, setSelected] = useState<{ side: 'left' | 'right'; item: LearningItem } | null>(null);
  const [shakingKey, setShakingKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string>('');
  const [roundFinished, setRoundFinished] = useState(false);
  const [lines, setLines] = useState<ConnectionLine[]>([]);
  const [dragState, setDragState] = useState<ActiveDrag | null>(null);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const leftCardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const rightCardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const dragPointerIdRef = useRef<number | null>(null);
  const didDragMoveRef = useRef(false);

  const startNewRound = useCallback(
    (items: LearningItem[]) => {
      setRound(buildRound(items));
      setMatchedIds([]);
      setSelected(null);
      setShakingKey(null);
      setFeedback('');
      setRoundFinished(false);
      setLines([]);
      setDragState(null);
    },
    [],
  );

  // 切換科目時重置題目與適合該科目的預設玩法
  useEffect(() => {
    setVariant(subject === 'abc' ? 'symbol' : 'picture');
    startNewRound(pool);
    return () => {
      audioManager.stopAll();
    };
  }, [pool, subject, startNewRound]);

  // 計算單張卡片的連線錨點（左欄取右側中點，右欄取左側中點）
  const getAnchorPoint = useCallback((side: 'left' | 'right', itemId: string): Point | null => {
    const board = boardRef.current;
    const el = side === 'left' ? leftCardRefs.current[itemId] : rightCardRefs.current[itemId];
    if (!board || !el) return null;
    const boardRect = board.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    return {
      x: side === 'left' ? elRect.right - boardRect.left - 4 : elRect.left - boardRect.left + 4,
      y: elRect.top - boardRect.top + elRect.height / 2,
    };
  }, []);

  const recomputeLines = useCallback(() => {
    const next: ConnectionLine[] = [];
    for (const id of matchedIds) {
      const item = leftItems.find((i) => i.id === id);
      const start = getAnchorPoint('left', id);
      const end = getAnchorPoint('right', id);
      if (item && start && end) {
        next.push({ itemId: id, color: item.color, start, end });
      }
    }
    setLines(next);
  }, [getAnchorPoint, leftItems, matchedIds]);

  useLayoutEffect(() => {
    recomputeLines();
    const board = boardRef.current;
    if (!board || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => recomputeLines());
    observer.observe(board);
    window.addEventListener('resize', recomputeLines);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', recomputeLines);
    };
  }, [recomputeLines]);

  const speakCardSound = useCallback(
    (side: 'left' | 'right', item: LearningItem) => {
      audioManager.unlock();
      if (side === 'right' && variant === 'picture') {
        void audioManager.speakWord(item);
      } else {
        void audioManager.speakItem(item);
      }
    },
    [variant],
  );

  const attemptMatch = useCallback(
    (leftItem: LearningItem, rightItem: LearningItem) => {
      if (leftItem.id === rightItem.id) {
        setMatchedIds((prev) => {
          if (prev.includes(leftItem.id)) return prev;
          const next = [...prev, leftItem.id];
          sfx.playSuccess();
          onEarnStars(1);
          setFeedback(
            `${leftItem.symbol}${leftItem.secondarySymbol ? leftItem.secondarySymbol : ''} ・ ${leftItem.emoji} ${leftItem.word}`,
          );

          if (next.length >= PAIR_COUNT) {
            setRoundFinished(true);
            window.setTimeout(() => {
              sfx.playCelebration();
              firePartyConfetti();
              void audioManager.speakEncourage(subject);
              onCompleteGame(3);
            }, 320);
          } else {
            fireSmallConfetti();
            void audioManager.speakWord(leftItem);
          }
          return next;
        });
        setSelected(null);
      } else {
        // 零挫敗感溫柔提示
        sfx.playGentleOops();
        const key = `${leftItem.id}-${rightItem.id}`;
        setShakingKey(key);
        setFeedback('再找找看哪兩個是好朋友喔！');
        void audioManager.speakItem(rightItem);
        window.setTimeout(() => {
          setShakingKey((cur) => (cur === key ? null : cur));
        }, 480);
        setSelected(null);
      }
    },
    [onCompleteGame, onEarnStars, subject],
  );

  const handleCardClick = (side: 'left' | 'right', item: LearningItem) => {
    if (roundFinished || matchedIds.includes(item.id)) return;
    if (didDragMoveRef.current) {
      didDragMoveRef.current = false;
      return;
    }

    if (!selected) {
      sfx.playTap();
      speakCardSound(side, item);
      setSelected({ side, item });
      return;
    }

    if (selected.side === side) {
      // 點同側：若點同一張取消選取，點另一張切換選取並發音
      sfx.playTap();
      if (selected.item.id === item.id) {
        setSelected(null);
      } else {
        speakCardSound(side, item);
        setSelected({ side, item });
      }
      return;
    }

    // 點另一側：檢查配對
    const leftItem = side === 'left' ? item : selected.item;
    const rightItem = side === 'right' ? item : selected.item;
    attemptMatch(leftItem, rightItem);
  };

  // 拖曳畫線手勢處理（同時保留點擊配對）
  const handleCardPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    side: 'left' | 'right',
    item: LearningItem,
  ) => {
    if (roundFinished || matchedIds.includes(item.id)) return;
    const anchor = getAnchorPoint(side, item.id);
    if (!anchor) return;
    dragPointerIdRef.current = e.pointerId;
    didDragMoveRef.current = false;
    setDragState({ side, item, start: anchor, current: anchor });
  };

  const handleBoardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState || dragPointerIdRef.current !== e.pointerId) return;
    const board = boardRef.current;
    if (!board) return;
    const rect = board.getBoundingClientRect();
    const cur: Point = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    const dist = Math.hypot(cur.x - dragState.start.x, cur.y - dragState.start.y);
    if (dist > 14 && !didDragMoveRef.current) {
      didDragMoveRef.current = true;
      speakCardSound(dragState.side, dragState.item);
    }
    if (didDragMoveRef.current) {
      setDragState((prev) => (prev ? { ...prev, current: cur } : null));
    }
  };

  const handleBoardPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState || dragPointerIdRef.current !== e.pointerId) return;
    const active = dragState;
    dragPointerIdRef.current = null;
    setDragState(null);

    if (!didDragMoveRef.current) {
      return; // 讓 onClick 接手單擊配對
    }

    // 檢查放開位置是否落在另一側某張未配對卡片上（增加 14px 寬容觸控熱區）
    const targetSide = active.side === 'left' ? 'right' : 'left';
    const targetList = targetSide === 'left' ? leftItems : rightItems;
    const targetRefs = targetSide === 'left' ? leftCardRefs.current : rightCardRefs.current;

    for (const candidate of targetList) {
      if (matchedIds.includes(candidate.id)) continue;
      const el = targetRefs[candidate.id];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (
        e.clientX >= r.left - 14 &&
        e.clientX <= r.right + 14 &&
        e.clientY >= r.top - 14 &&
        e.clientY <= r.bottom + 14
      ) {
        const leftItem = active.side === 'left' ? active.item : candidate;
        const rightItem = active.side === 'right' ? active.item : candidate;
        attemptMatch(leftItem, rightItem);
        break;
      }
    }
    window.setTimeout(() => {
      didDragMoveRef.current = false;
    }, 30);
  };

  const isAbc = subject === 'abc';

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center px-3 sm:px-6 pb-4 pt-1 max-w-4xl w-full mx-auto overflow-hidden">
      {/* 頂部玩法切換 + 進度星星列 */}
      <div className="shrink-0 w-full flex items-center justify-between gap-2 flex-wrap mb-2">
        <div className="flex items-center gap-1.5 bg-white/90 p-1 rounded-2xl border-2 border-slate-200/80 shadow-xs">
          <BouncyButton
            onClick={() => {
              setVariant('symbol');
              startNewRound(pool);
            }}
            className={`px-3 sm:px-4 h-10 rounded-xl font-black text-xs sm:text-sm transition-colors ${
              variant === 'symbol'
                ? 'bg-indigo-500 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {isAbc ? 'Aa 大小寫配對' : 'ㄅㄆ 同符號配對'}
          </BouncyButton>
          <BouncyButton
            onClick={() => {
              setVariant('picture');
              startNewRound(pool);
            }}
            className={`px-3 sm:px-4 h-10 rounded-xl font-black text-xs sm:text-sm transition-colors ${
              variant === 'picture'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {isAbc ? '🍎 圖案單字配對' : '🦓 圖案詞彙配對'}
          </BouncyButton>
        </div>

        {/* 4 顆星星完成進度 */}
        <div className="flex items-center gap-1.5 bg-white/90 px-3.5 py-1.5 rounded-full border-2 border-amber-200 shadow-xs">
          {Array.from({ length: PAIR_COUNT }).map((_, idx) => {
            const filled = idx < matchedIds.length;
            return (
              <motion.div
                key={idx}
                animate={filled ? { scale: [1, 1.35, 1] } : undefined}
                transition={{ duration: 0.35 }}
              >
                <Star
                  className={`w-6 h-6 sm:w-7 sm:h-7 ${
                    filled ? 'fill-amber-400 text-amber-500' : 'text-slate-300 fill-slate-100'
                  }`}
                />
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* 引導提示文字 */}
      <div className="shrink-0 h-8 flex items-center justify-center mb-1.5">
        <AnimatePresence mode="wait">
          <motion.div
            key={feedback || 'prompt'}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`px-4 py-0.5 rounded-full font-black text-sm sm:text-base ${
              feedback.includes('・')
                ? 'bg-emerald-100 text-emerald-700'
                : feedback
                  ? 'bg-amber-100 text-amber-700'
                  : 'text-slate-600'
            }`}
          >
            {feedback || '點一點或拉一條線，把好朋友連起來！'}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 連連看主遊戲板（左欄 + SVG 連線層 + 右欄） */}
      <div
        ref={boardRef}
        onPointerMove={handleBoardPointerMove}
        onPointerUp={handleBoardPointerUp}
        onPointerCancel={handleBoardPointerUp}
        className="flex-1 min-h-0 w-full relative grid grid-cols-[1fr_minmax(56px,120px)_1fr] sm:grid-cols-[1fr_minmax(96px,180px)_1fr] items-stretch py-1 touch-none"
      >
        {/* SVG 彩色曲線層 */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible">
          {lines.map((line) => {
            const d = buildCurvePath(line.start, line.end);
            return (
              <g key={line.itemId}>
                <motion.path
                  d={d}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={14}
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                />
                <motion.path
                  d={d}
                  fill="none"
                  stroke={line.color}
                  strokeWidth={8}
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                />
                <circle cx={line.start.x} cy={line.start.y} r={7} fill={line.color} stroke="#FFFFFF" strokeWidth={3} />
                <circle cx={line.end.x} cy={line.end.y} r={7} fill={line.color} stroke="#FFFFFF" strokeWidth={3} />
              </g>
            );
          })}

          {/* 拖曳中的彩虹引導虛線 */}
          {dragState && didDragMoveRef.current && (
            <g>
              <path
                d={buildCurvePath(dragState.start, dragState.current)}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={12}
                strokeLinecap="round"
                opacity={0.8}
              />
              <path
                d={buildCurvePath(dragState.start, dragState.current)}
                fill="none"
                stroke={dragState.item.color}
                strokeWidth={7}
                strokeLinecap="round"
                strokeDasharray="12 10"
              />
              <circle
                cx={dragState.current.x}
                cy={dragState.current.y}
                r={9}
                fill={dragState.item.color}
                stroke="#FFFFFF"
                strokeWidth={3}
              />
            </g>
          )}
        </svg>

        {/* 左欄：字母 / 注音符號 */}
        <div className="flex flex-col justify-between gap-2.5 sm:gap-3.5 z-20">
          {leftItems.map((item) => {
            const isMatched = matchedIds.includes(item.id);
            const isSelected = selected?.side === 'left' && selected.item.id === item.id;
            const isShaking = shakingKey?.startsWith(`${item.id}-`) ?? false;

            return (
              <motion.button
                key={`left-${item.id}`}
                ref={(el) => {
                  leftCardRefs.current[item.id] = el;
                }}
                type="button"
                onPointerDown={(e) => handleCardPointerDown(e, 'left', item)}
                onClick={() => handleCardClick('left', item)}
                animate={
                  isShaking
                    ? { x: [0, -8, 8, -6, 6, 0] }
                    : isMatched
                      ? { scale: [1, 1.05, 1] }
                      : isSelected
                        ? { scale: 1.04 }
                        : { scale: 1 }
                }
                transition={{ duration: 0.35 }}
                style={{ backgroundColor: item.color }}
                aria-label={`左欄 ${item.symbol}`}
                className={`relative flex-1 min-h-[72px] rounded-3xl border-4 toy-card flex items-center justify-center text-white cursor-pointer select-none ${
                  isSelected
                    ? 'border-amber-300 ring-5 ring-amber-300/80'
                    : isMatched
                      ? 'border-white opacity-95'
                      : 'border-white'
                }`}
              >
                <span className="font-black text-5xl sm:text-6xl drop-shadow-xs leading-none">
                  {item.symbol}
                </span>

                {/* 右緣小圓點接頭 */}
                <span
                  className={`absolute -right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-3 border-white shadow-xs ${
                    isMatched ? 'bg-amber-400' : isSelected ? 'bg-amber-300 scale-125' : 'bg-white/90'
                  }`}
                />

                {isMatched && (
                  <span className="absolute top-2 left-2.5 w-7 h-7 rounded-full bg-white text-emerald-500 flex items-center justify-center shadow-xs">
                    <Check className="w-5 h-5" strokeWidth={3.2} />
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* 中央留白供彩色連線穿越 */}
        <div aria-hidden="true" />

        {/* 右欄：小寫字母 / 相同符號 / 可愛圖案例詞 */}
        <div className="flex flex-col justify-between gap-2.5 sm:gap-3.5 z-20">
          {rightItems.map((item) => {
            const isMatched = matchedIds.includes(item.id);
            const isSelected = selected?.side === 'right' && selected.item.id === item.id;
            const isShaking = shakingKey?.endsWith(`-${item.id}`) ?? false;

            return (
              <motion.button
                key={`right-${item.id}`}
                ref={(el) => {
                  rightCardRefs.current[item.id] = el;
                }}
                type="button"
                onPointerDown={(e) => handleCardPointerDown(e, 'right', item)}
                onClick={() => handleCardClick('right', item)}
                animate={
                  isShaking
                    ? { x: [0, -8, 8, -6, 6, 0] }
                    : isMatched
                      ? { scale: [1, 1.05, 1] }
                      : isSelected
                        ? { scale: 1.04 }
                        : { scale: 1 }
                }
                transition={{ duration: 0.35 }}
                style={
                  isMatched
                    ? { backgroundColor: item.softBg, borderColor: item.color }
                    : undefined
                }
                aria-label={
                  variant === 'picture'
                    ? `右欄 ${item.word}`
                    : `右欄 ${item.secondarySymbol ?? item.symbol}`
                }
                className={`relative flex-1 min-h-[72px] rounded-3xl border-4 toy-card flex items-center justify-center gap-2 sm:gap-3 px-3 cursor-pointer select-none ${
                  isSelected
                    ? 'bg-amber-50 border-amber-400 ring-5 ring-amber-300/80'
                    : isMatched
                      ? ''
                      : 'bg-white border-white'
                }`}
              >
                {/* 左緣小圓點接頭 */}
                <span
                  style={isMatched ? { backgroundColor: item.color } : undefined}
                  className={`absolute -left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-3 border-white shadow-xs ${
                    isMatched ? '' : isSelected ? 'bg-amber-400 scale-125' : 'bg-slate-300'
                  }`}
                />

                {variant === 'picture' ? (
                  <>
                    <span className="text-4xl sm:text-5xl leading-none drop-shadow-xs" aria-hidden="true">
                      {item.emoji}
                    </span>
                    <div className="text-left min-w-0">
                      <div className="font-black text-lg sm:text-2xl text-slate-800 truncate leading-tight">
                        {item.word}
                      </div>
                      {item.wordMeaning && (
                        <div className="text-xs sm:text-sm font-bold text-slate-500">{item.wordMeaning}</div>
                      )}
                    </div>
                  </>
                ) : (
                  <span
                    style={{ color: item.color }}
                    className="font-black text-5xl sm:text-6xl leading-none drop-shadow-2xs"
                  >
                    {item.secondarySymbol ?? item.symbol}
                  </span>
                )}

                {isMatched && (
                  <span className="absolute top-2 right-2.5 w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                    <Check className="w-5 h-5" strokeWidth={3.2} />
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* 過關慶祝彈窗 */}
        <AnimatePresence>
          {roundFinished && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs flex items-center justify-center p-4 z-40"
            >
              <motion.div
                initial={{ scale: 0.85, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="w-full max-w-md bg-white rounded-[2.5rem] p-7 sm:p-8 border-4 border-amber-300 toy-card text-center"
              >
                <motion.div
                  animate={{ rotate: [-6, 6, -6], scale: [1, 1.08, 1] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                  className="w-24 h-24 mx-auto rounded-full bg-amber-100 flex items-center justify-center mb-4"
                >
                  <Trophy className="w-12 h-12 text-amber-500" />
                </motion.div>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-800 mb-2">全部連對囉！</h2>
                <p className="text-lg font-bold text-amber-600 mb-6 flex items-center justify-center gap-1.5">
                  <Sparkles className="w-5 h-5" />
                  過關獎勵 +3 顆大星星！
                </p>

                <div className="flex flex-col gap-3">
                  <BouncyButton
                    onClick={() => startNewRound(pool)}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-sky-500 text-white font-black text-xl border-3 border-white toy-btn flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-6 h-6" />
                    再玩一局連連看！
                  </BouncyButton>
                  <BouncyButton
                    onClick={onBackToHub}
                    className="w-full py-3.5 rounded-2xl bg-slate-100 text-slate-700 font-black text-lg"
                  >
                    換其他遊戲
                  </BouncyButton>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
