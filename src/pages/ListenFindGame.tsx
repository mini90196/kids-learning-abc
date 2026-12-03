import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Sparkles, Star, Trophy } from 'lucide-react';
import type { LearningItem, SubjectType } from '../data/types';
import { getItemsBySubject } from '../data';
import { audioManager } from '../services/audioManager';
import { sfx } from '../services/sfx';
import { firePartyConfetti, fireSmallConfetti } from '../services/confetti';
import { MascotSpeaker } from '../components/MascotSpeaker';
import { BouncyButton } from '../components/BouncyButton';

interface ListenFindGameProps {
  subject: SubjectType;
  onEarnStars: (count: number) => void;
  onCompleteGame: (bonusStars: number) => void;
  onBackToHub: () => void;
}

interface Question {
  target: LearningItem;
  options: LearningItem[];
}

const TOTAL_QUESTIONS = 5;

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createQuestion(pool: LearningItem[], optionCount: number, excludeIds: string[]): Question {
  const candidates = pool.filter((item) => !excludeIds.includes(item.id));
  const targetPool = candidates.length > 0 ? candidates : pool;
  const target = targetPool[Math.floor(Math.random() * targetPool.length)];

  const distractors = shuffleArray(pool.filter((item) => item.id !== target.id)).slice(0, optionCount - 1);
  const options = shuffleArray([target, ...distractors]);

  return { target, options };
}

export function ListenFindGame({
  subject,
  onEarnStars,
  onCompleteGame,
  onBackToHub,
}: ListenFindGameProps) {
  const pool = useMemo(() => getItemsBySubject(subject), [subject]);

  const [questionIndex, setQuestionIndex] = useState(0);
  const [usedTargetIds, setUsedTargetIds] = useState<string[]>([]);
  const [question, setQuestion] = useState<Question>(() => createQuestion(pool, 3, []));
  const [triedWrongIds, setTriedWrongIds] = useState<string[]>([]);
  const [shakingId, setShakingId] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [roundFinished, setRoundFinished] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [feedbackText, setFeedbackText] = useState<string>('');
  const nextTimerRef = useRef<number | null>(null);

  const speakCurrentTarget = useCallback(async (target: LearningItem) => {
    setSpeaking(true);
    await audioManager.speakGamePrompt(target, 'find');
    setSpeaking(false);
  }, []);

  const startNewRound = useCallback(
    (items: LearningItem[]) => {
      if (nextTimerRef.current) {
        window.clearTimeout(nextTimerRef.current);
        nextTimerRef.current = null;
      }
      const firstQ = createQuestion(items, 3, []);
      setQuestionIndex(0);
      setUsedTargetIds([firstQ.target.id]);
      setQuestion(firstQ);
      setTriedWrongIds([]);
      setShakingId(null);
      setSolved(false);
      setRoundFinished(false);
      setFeedbackText('');
      void speakCurrentTarget(firstQ.target);
    },
    [speakCurrentTarget],
  );

  // 切換科目時重新開始
  useEffect(() => {
    startNewRound(pool);
    return () => {
      if (nextTimerRef.current) window.clearTimeout(nextTimerRef.current);
      audioManager.stopAll();
    };
  }, [pool, startNewRound]);

  const handleSelectOption = (option: LearningItem) => {
    if (solved || roundFinished) return;
    audioManager.unlock();

    if (option.id === question.target.id) {
      setSolved(true);
      setFeedbackText(`${option.symbol} — ${option.word}${option.wordMeaning ? ` (${option.wordMeaning})` : ''}`);
      sfx.playSuccess();
      fireSmallConfetti();
      onEarnStars(1);

      void (async () => {
        setSpeaking(true);
        await audioManager.speakEncourage(subject);
        setSpeaking(false);
      })();

      nextTimerRef.current = window.setTimeout(() => {
        if (questionIndex + 1 >= TOTAL_QUESTIONS) {
          setRoundFinished(true);
          sfx.playCelebration();
          firePartyConfetti();
          onCompleteGame(3);
        } else {
          const nextIdx = questionIndex + 1;
          const optionCount = nextIdx >= 2 ? 4 : 3;
          const nextQ = createQuestion(pool, optionCount, usedTargetIds);
          setQuestionIndex(nextIdx);
          setUsedTargetIds((prev) => [...prev, nextQ.target.id]);
          setQuestion(nextQ);
          setTriedWrongIds([]);
          setShakingId(null);
          setSolved(false);
          setFeedbackText('');
          void speakCurrentTarget(nextQ.target);
        }
      }, 1550);
    } else {
      // 零挫敗感：輕輕搖動並溫柔唸出點到的符號
      sfx.playGentleOops();
      setShakingId(option.id);
      setTriedWrongIds((prev) => (prev.includes(option.id) ? prev : [...prev, option.id]));
      setFeedbackText(`這個是「${option.symbol}」喔，我們再試一次！`);
      void audioManager.speakGentleHint(option);
      window.setTimeout(() => {
        setShakingId((cur) => (cur === option.id ? null : cur));
      }, 500);
    }
  };

  if (roundFinished) {
    return (
      <div className="flex-1 min-h-0 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-md bg-white rounded-[2.5rem] p-7 sm:p-8 border-4 border-amber-300 toy-card text-center"
        >
          <motion.div
            animate={{ rotate: [-6, 6, -6], scale: [1, 1.08, 1] }}
            transition={{ duration: 1.6, repeat: Infinity }}
            className="w-24 h-24 mx-auto rounded-full bg-amber-100 flex items-center justify-center mb-4"
          >
            <Trophy className="w-13 h-13 text-amber-500" />
          </motion.div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-800 mb-2">太棒了！全對過關！</h2>
          <p className="text-lg font-bold text-amber-600 mb-6 flex items-center justify-center gap-1.5">
            <Sparkles className="w-5 h-5" />
            獲得過關獎勵 +3 顆大星星！
          </p>

          <div className="flex flex-col gap-3">
            <BouncyButton
              onClick={() => startNewRound(pool)}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-white font-black text-xl border-3 border-white toy-btn flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-6 h-6" />
              再玩一輪！
            </BouncyButton>
            <BouncyButton
              onClick={onBackToHub}
              className="w-full py-3.5 rounded-2xl bg-slate-100 text-slate-700 font-black text-lg"
            >
              換其他遊戲
            </BouncyButton>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-between px-4 sm:px-6 pb-5 pt-1 max-w-4xl w-full mx-auto overflow-hidden">
      {/* 頂部 5 顆星星進度列 */}
      <div className="shrink-0 flex items-center gap-2 sm:gap-3 bg-white/85 px-4 py-2 rounded-full border-2 border-amber-200 shadow-xs">
        {Array.from({ length: TOTAL_QUESTIONS }).map((_, idx) => {
          const earned = idx < questionIndex || (idx === questionIndex && solved);
          const current = idx === questionIndex && !solved;
          return (
            <motion.div
              key={idx}
              animate={earned ? { scale: [1, 1.35, 1] } : current ? { scale: [1, 1.12, 1] } : undefined}
              transition={current ? { duration: 1.4, repeat: Infinity } : { duration: 0.4 }}
            >
              <Star
                className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                  earned
                    ? 'fill-amber-400 text-amber-500'
                    : current
                      ? 'text-amber-400 fill-amber-100'
                      : 'text-slate-300 fill-slate-100'
                }`}
              />
            </motion.div>
          );
        })}
      </div>

      {/* 中央喇叭與親切提示區 */}
      <div className="shrink-0 flex flex-col items-center my-2 sm:my-3">
        <MascotSpeaker
          onSpeak={() => void speakCurrentTarget(question.target)}
          speaking={speaking}
          label="點我聽題目"
          size="lg"
          accentColor={subject === 'abc' ? '#FF6B6B' : '#14B8A6'}
        />
        <div className="h-8 mt-2 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {feedbackText ? (
              <motion.div
                key={feedbackText}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`px-4 py-1 rounded-full font-black text-base sm:text-lg ${
                  solved
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                {feedbackText}
              </motion.div>
            ) : (
              <motion.div
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-base sm:text-lg font-extrabold text-slate-600"
              >
                仔細聽，點出正確的卡片！
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 超大選項卡片網格 */}
      <div
        className={`w-full flex-1 min-h-0 max-h-[340px] grid gap-3 sm:gap-5 items-stretch ${
          question.options.length === 3
            ? 'grid-cols-3'
            : 'grid-cols-2 sm:grid-cols-4'
        }`}
      >
        {question.options.map((option) => {
          const isTarget = option.id === question.target.id;
          const isWrongTried = triedWrongIds.includes(option.id);
          const isShaking = shakingId === option.id;
          const isWinner = solved && isTarget;

          return (
            <motion.button
              key={`${questionIndex}-${option.id}`}
              type="button"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={
                isShaking
                  ? { x: [0, -10, 10, -7, 7, 0], scale: 0.96, opacity: 0.65 }
                  : isWinner
                    ? { scale: [1, 1.08, 1.03], opacity: 1 }
                    : { scale: 1, opacity: isWrongTried ? 0.45 : 1 }
              }
              transition={{ duration: isShaking ? 0.45 : 0.3 }}
              whileTap={!solved ? { scale: 0.92 } : undefined}
              onClick={() => handleSelectOption(option)}
              style={{
                backgroundColor: option.color,
              }}
              className={`relative rounded-[2rem] border-4 toy-card flex flex-col items-center justify-center p-3 text-white cursor-pointer overflow-hidden ${
                isWinner
                  ? 'border-amber-300 ring-6 ring-amber-300/70'
                  : 'border-white'
              }`}
            >
              <span className="font-black text-6xl sm:text-7xl md:text-8xl drop-shadow-sm leading-none select-none">
                {option.symbol}
              </span>
              {option.secondarySymbol && (
                <span className="font-bold text-2xl sm:text-3xl opacity-90 mt-1 leading-none">
                  {option.secondarySymbol}
                </span>
              )}

              {/* 答對時浮現可愛圖案例字 */}
              <AnimatePresence>
                {isWinner && (
                  <motion.div
                    initial={{ scale: 0, y: 12 }}
                    animate={{ scale: 1, y: 0 }}
                    className="mt-2 bg-white/95 text-slate-800 px-3 py-1 rounded-full font-black text-sm sm:text-base flex items-center gap-1.5 shadow-md"
                  >
                    <span aria-hidden="true">{option.emoji}</span>
                    <span>{option.word}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
