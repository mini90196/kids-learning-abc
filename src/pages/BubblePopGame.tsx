import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Sparkles, Star, Trophy, Volume2 } from 'lucide-react';
import type { LearningItem, SubjectType } from '../data/types';
import { getItemsBySubject } from '../data';
import { audioManager } from '../services/audioManager';
import { sfx } from '../services/sfx';
import { firePartyConfetti, fireSmallConfetti } from '../services/confetti';
import { BouncyButton } from '../components/BouncyButton';

interface BubblePopGameProps {
  subject: SubjectType;
  showHint: boolean;
  onEarnStars: (count: number) => void;
  onCompleteGame: (bonusStars: number) => void;
  onBackToHub: () => void;
}

interface FloatingBubble {
  uid: number;
  item: LearningItem;
  xPercent: number;   // 10 ~ 86
  yPercent: number;   // 105 down to -18
  speed: number;      // percent per second (gentle toddler-friendly speed)
  swayPhase: number;
  swayAmp: number;
  size: number;       // px
  wobbleUntil: number;
}

interface PopBurst {
  id: number;
  xPercent: number;
  yPercent: number;
  color: string;
  symbol: string;
}

const TARGET_POP_GOAL = 5;
const MAX_BUBBLES = 7;

function pickRandomItem(pool: LearningItem[], excludeId?: string): LearningItem {
  const candidates = excludeId ? pool.filter((i) => i.id !== excludeId) : pool;
  return candidates[Math.floor(Math.random() * candidates.length)] ?? pool[0];
}

export function BubblePopGame({
  subject,
  showHint,
  onEarnStars,
  onCompleteGame,
  onBackToHub,
}: BubblePopGameProps) {
  const pool = useMemo(() => getItemsBySubject(subject), [subject]);

  const [target, setTarget] = useState<LearningItem>(() => pickRandomItem(pool));
  const [poppedCount, setPoppedCount] = useState(0);
  const [bubbles, setBubbles] = useState<FloatingBubble[]>([]);
  const [bursts, setBursts] = useState<PopBurst[]>([]);
  const [roundFinished, setRoundFinished] = useState(false);

  const nextUidRef = useRef(1);
  const lastFrameRef = useRef<number | null>(null);
  const spawnAccumRef = useRef(0);
  const targetRef = useRef<LearningItem>(target);
  const finishedRef = useRef(false);

  targetRef.current = target;
  finishedRef.current = roundFinished;

  const createBubble = useCallback(
    (forceTarget: boolean, startY?: number): FloatingBubble => {
      const currentTarget = targetRef.current;
      const item = forceTarget ? currentTarget : pickRandomItem(pool, currentTarget.id);
      const uid = nextUidRef.current++;
      return {
        uid,
        item,
        xPercent: 12 + Math.random() * 72,
        yPercent: startY ?? 108,
        speed: 9 + Math.random() * 5.5, // 平緩飄升速度，幼兒容易點擊
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 2.2 + Math.random() * 2.5,
        size: 96 + Math.floor(Math.random() * 20),
        wobbleUntil: 0,
      };
    },
    [pool],
  );

  const startRound = useCallback(
    (prevTargetId?: string) => {
      const nextTarget = pickRandomItem(pool, prevTargetId);
      targetRef.current = nextTarget;
      finishedRef.current = false;
      setTarget(nextTarget);
      setPoppedCount(0);
      setBursts([]);
      setRoundFinished(false);

      // 初始先放 4 顆分佈於下方的泡泡（其中 2 顆為目標）
      const initial: FloatingBubble[] = [
        createBubble(true, 76),
        createBubble(false, 88),
        createBubble(true, 98),
        createBubble(false, 108),
      ];
      // 均勻拉開水平位置避免重疊
      initial[0].xPercent = 20;
      initial[1].xPercent = 45;
      initial[2].xPercent = 70;
      initial[3].xPercent = 32;
      setBubbles(initial);

      void audioManager.speakGamePrompt(nextTarget, 'bubble');
    },
    [createBubble, pool],
  );

  // 切換科目時重新開始
  useEffect(() => {
    startRound();
    return () => {
      audioManager.stopAll();
    };
  }, [pool, startRound]);

  // requestAnimationFrame 驅動平緩飄升物理
  useEffect(() => {
    if (roundFinished) return;
    let rafId = 0;
    lastFrameRef.current = performance.now();

    const step = (now: number) => {
      const prev = lastFrameRef.current ?? now;
      const dt = Math.min(0.05, (now - prev) / 1000);
      lastFrameRef.current = now;
      spawnAccumRef.current += dt;

      setBubbles((current) => {
        const updated = current
          .map((b) => ({
            ...b,
            yPercent: b.yPercent - b.speed * dt,
            swayPhase: b.swayPhase + dt * 1.8,
          }))
          .filter((b) => b.yPercent > -18);

        if (spawnAccumRef.current >= 0.95 && updated.length < MAX_BUBBLES && !finishedRef.current) {
          spawnAccumRef.current = 0;
          const targetOnScreen = updated.filter((b) => b.item.id === targetRef.current.id).length;
          // 場上目標泡泡少於 2 顆時優先補目標，確保幼兒體驗流暢
          const shouldSpawnTarget = targetOnScreen < 2 ? true : Math.random() < 0.45;
          updated.push(createBubble(shouldSpawnTarget));
        }

        return updated;
      });

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [createBubble, roundFinished]);

  const handleTapBubble = (bubble: FloatingBubble) => {
    if (roundFinished) return;
    audioManager.unlock();

    if (bubble.item.id === target.id) {
      sfx.playBubblePop();
      void audioManager.speakItem(bubble.item);

      // 移除泡泡並觸發破泡粒子
      setBubbles((prev) => prev.filter((b) => b.uid !== bubble.uid));
      const burstId = Date.now() + Math.random();
      setBursts((prev) => [
        ...prev,
        {
          id: burstId,
          xPercent: bubble.xPercent,
          yPercent: bubble.yPercent,
          color: bubble.item.color,
          symbol: bubble.item.symbol,
        },
      ]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== burstId));
      }, 650);

      onEarnStars(1);

      setPoppedCount((prev) => {
        const next = prev + 1;
        if (next >= TARGET_POP_GOAL) {
          finishedRef.current = true;
          setRoundFinished(true);
          window.setTimeout(() => {
            sfx.playCelebration();
            firePartyConfetti();
            void audioManager.speakEncourage(subject);
            onCompleteGame(3);
          }, 260);
        } else {
          fireSmallConfetti();
        }
        return next;
      });
    } else {
      // 點到非目標泡泡：溫柔彈跳並唸出該符號發音（機會教育、無懲罰）
      sfx.playTap();
      void audioManager.speakItem(bubble.item);
      const until = performance.now() + 450;
      setBubbles((prev) =>
        prev.map((b) => (b.uid === bubble.uid ? { ...b, wobbleUntil: until } : b)),
      );
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col px-3 sm:px-6 pb-4 max-w-5xl w-full mx-auto overflow-hidden">
      {/* 頂部目標任務與收集進度列 */}
      <div className="shrink-0 bg-white/92 rounded-3xl px-4 py-2.5 sm:px-6 sm:py-3 border-3 border-sky-200 shadow-sm flex items-center justify-between gap-3 z-20 mb-3">
        <div className="flex items-center gap-3">
          <BouncyButton
            onClick={() => void audioManager.speakGamePrompt(target, 'bubble')}
            style={{ backgroundColor: target.color }}
            aria-label="重播目標發音"
            className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl border-3 border-white toy-btn flex items-center justify-center text-white shrink-0"
          >
            <Volume2 className="w-7 h-7" strokeWidth={2.8} />
          </BouncyButton>

          <div className="flex items-center gap-2.5">
            <span className="text-sm sm:text-base font-extrabold text-slate-600 hidden sm:inline">
              請戳泡泡：
            </span>
            {showHint ? (
              <div
                style={{ backgroundColor: target.softBg, borderColor: target.color, color: target.color }}
                className="px-4 py-1 rounded-2xl border-3 font-black text-2xl sm:text-3xl leading-none flex items-center gap-1.5"
              >
                <span>{target.symbol}</span>
                {target.secondarySymbol && <span className="text-xl opacity-80">{target.secondarySymbol}</span>}
              </div>
            ) : (
              <div className="px-3.5 py-1.5 rounded-2xl bg-sky-100 text-sky-700 font-black text-base">
                點喇叭聽聲音！
              </div>
            )}
          </div>
        </div>

        {/* 5 顆泡泡進度 */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {Array.from({ length: TARGET_POP_GOAL }).map((_, idx) => {
            const filled = idx < poppedCount;
            return (
              <motion.div
                key={idx}
                animate={filled ? { scale: [1, 1.35, 1] } : undefined}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center ${
                  filled
                    ? 'bg-amber-400 border-amber-500 text-white'
                    : 'bg-sky-50 border-sky-200 text-sky-200'
                }`}
              >
                <Star className={`w-4 h-4 sm:w-5 sm:h-5 ${filled ? 'fill-white' : ''}`} />
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* 天空泡泡遊樂區 */}
      <div className="flex-1 min-h-0 relative rounded-[2.2rem] border-4 border-white shadow-inner overflow-hidden bg-gradient-to-b from-[#BCE7FF] via-[#DFF4FF] to-[#FFFDF5]">
        {/* 裝飾雲朵 */}
        <div className="absolute top-6 left-8 w-24 h-10 rounded-full bg-white/65 blur-[1px] pointer-events-none" />
        <div className="absolute top-14 right-12 w-32 h-12 rounded-full bg-white/60 blur-[1px] pointer-events-none" />
        <div className="absolute bottom-10 left-1/4 w-28 h-10 rounded-full bg-white/50 blur-[1px] pointer-events-none" />

        {/* 飄浮泡泡 */}
        {!roundFinished &&
          bubbles.map((b) => {
            const swayX = Math.sin(b.swayPhase) * b.swayAmp;
            const isWobbling = performance.now() < b.wobbleUntil;
            return (
              <button
                key={b.uid}
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleTapBubble(b);
                }}
                style={{
                  left: `${Math.min(86, Math.max(4, b.xPercent + swayX))}%`,
                  top: `${b.yPercent}%`,
                  width: `${b.size}px`,
                  height: `${b.size}px`,
                  ['--bubble-color' as string]: `${b.item.color}88`,
                  ['--bubble-edge' as string]: `${b.item.color}CC`,
                  transform: isWobbling ? 'scale(1.12, 0.88)' : 'scale(1)',
                }}
                aria-label={`泡泡 ${b.item.symbol}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full soap-bubble flex items-center justify-center cursor-pointer active:scale-110 transition-transform duration-100"
              >
                {/* 泡泡高光 */}
                <span className="absolute top-3 left-4 w-5 h-3 rounded-full bg-white/80 -rotate-25 pointer-events-none" />
                <span className="font-black text-4xl sm:text-5xl text-slate-800 drop-shadow-[0_2px_2px_rgba(255,255,255,0.9)] select-none leading-none">
                  {b.item.symbol}
                </span>
              </button>
            );
          })}

        {/* 破泡粒子特效 */}
        <AnimatePresence>
          {bursts.map((burst) => (
            <motion.div
              key={burst.id}
              initial={{ scale: 0.6, opacity: 1 }}
              animate={{ scale: 1.8, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              style={{
                left: `${burst.xPercent}%`,
                top: `${burst.yPercent}%`,
                borderColor: burst.color,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border-6 pointer-events-none flex items-center justify-center"
            >
              <span className="font-black text-3xl text-amber-500 drop-shadow-xs">+1 ⭐</span>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* 過關慶祝覆蓋層 */}
        <AnimatePresence>
          {roundFinished && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-sky-900/25 backdrop-blur-xs flex items-center justify-center p-4 z-30"
            >
              <motion.div
                initial={{ scale: 0.85, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="w-full max-w-md bg-white rounded-[2.4rem] p-7 border-4 border-amber-300 toy-card text-center"
              >
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="w-22 h-22 mx-auto rounded-full bg-sky-100 flex items-center justify-center mb-3"
                >
                  <Trophy className="w-12 h-12 text-amber-500" />
                </motion.div>
                <div className="text-4xl font-black text-slate-800 mb-1">
                  「{target.symbol}」泡泡達人！
                </div>
                <div className="text-lg font-bold text-slate-500 mb-2">
                  {target.emoji} {target.word}
                  {target.wordMeaning ? ` (${target.wordMeaning})` : ''}
                </div>
                <p className="text-base font-extrabold text-amber-600 mb-6 flex items-center justify-center gap-1.5">
                  <Sparkles className="w-5 h-5" />
                  過關獎勵 +3 顆星星！
                </p>

                <div className="flex flex-col gap-3">
                  <BouncyButton
                    onClick={() => startRound(target.id)}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-400 to-sky-500 text-white font-black text-xl border-3 border-white toy-btn flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-6 h-6" />
                    玩下一個符號泡泡！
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
