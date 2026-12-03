import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, Home, Settings, Star, Volume2, VolumeX } from 'lucide-react';
import type { AppRoute, SubjectType } from '../data/types';
import { BouncyButton } from './BouncyButton';

interface AppShellProps {
  route: AppRoute;
  subject: SubjectType;
  stars: number;
  soundEnabled: boolean;
  onGoHome: () => void;
  onGoBack: () => void;
  onSwitchSubject: (subject: SubjectType) => void;
  onOpenRewards: () => void;
  onToggleSound: () => void;
  onOpenParentSettings: () => void;
  children: ReactNode;
}

const HOLD_MS = 1500;

export function AppShell({
  route,
  subject,
  stars,
  soundEnabled,
  onGoHome,
  onGoBack,
  onSwitchSubject,
  onOpenRewards,
  onToggleSound,
  onOpenParentSettings,
  children,
}: AppShellProps) {
  const [holdProgress, setHoldProgress] = useState(0);
  const holdStartRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const [showHoldTip, setShowHoldTip] = useState(false);

  const stopHold = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    holdStartRef.current = null;
    setHoldProgress(0);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startHold = () => {
    holdStartRef.current = performance.now();
    const tick = (now: number) => {
      if (holdStartRef.current === null) return;
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(1, elapsed / HOLD_MS);
      setHoldProgress(pct);
      if (pct >= 1) {
        stopHold();
        onOpenParentSettings();
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const handleShortTapSettings = () => {
    if (holdProgress < 0.9) {
      setShowHoldTip(true);
      window.setTimeout(() => setShowHoldTip(false), 1800);
    }
  };

  const showSubjectToggle = route !== 'home' && route !== 'rewards';

  return (
    <div className="h-[100dvh] w-full flex flex-col playful-bg overflow-hidden relative">
      {/* 固定頂部 App 導覽列 */}
      <header className="shrink-0 z-30 px-4 sm:px-6 pt-3 pb-2 flex items-center justify-between gap-2">
        {/* 左側：返回／首頁 + 科目切換 */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {route !== 'home' ? (
            <BouncyButton
              onClick={route === 'mode-hub' ? onGoHome : onGoBack}
              aria-label={route === 'mode-hub' ? '回首頁' : '返回'}
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white border-3 border-amber-200 toy-btn flex items-center justify-center text-amber-600 shrink-0"
            >
              {route === 'mode-hub' ? (
                <Home className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.8} />
              ) : (
                <ArrowLeft className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.8} />
              )}
            </BouncyButton>
          ) : (
            <div className="flex items-center gap-2.5 pl-0.5">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-400 border-3 border-white shadow-md flex items-center justify-center text-white font-black text-xl shrink-0">
                Aㄅ
              </div>
              <span className="font-black text-lg sm:text-xl text-slate-800 tracking-tight hidden sm:inline whitespace-nowrap">
                快樂點讀樂園
              </span>
            </div>
          )}

          {showSubjectToggle && (
            <div className="bg-white/90 p-1 rounded-2xl border-2 border-slate-200/80 shadow-sm flex items-center gap-1">
              <BouncyButton
                onClick={() => onSwitchSubject('abc')}
                className={`px-3 sm:px-4 h-10 sm:h-11 rounded-xl font-black text-sm sm:text-base transition-colors ${
                  subject === 'abc'
                    ? 'bg-rose-500 text-white shadow-xs'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                ABC
              </BouncyButton>
              <BouncyButton
                onClick={() => onSwitchSubject('bopomofo')}
                className={`px-3 sm:px-4 h-10 sm:h-11 rounded-xl font-black text-sm sm:text-base transition-colors ${
                  subject === 'bopomofo'
                    ? 'bg-teal-500 text-white shadow-xs'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                ㄅㄆㄇ
              </BouncyButton>
            </div>
          )}
        </div>

        {/* 右側：星星貼紙冊 + 聲音開關 + 長按家長鎖 */}
        <div className="flex items-center gap-2 relative">
          <BouncyButton
            onClick={onOpenRewards}
            aria-label="星星貼紙冊"
            className={`h-12 sm:h-14 px-3.5 sm:px-4 rounded-2xl border-3 toy-btn flex items-center gap-1.5 font-black text-base sm:text-lg ${
              route === 'rewards'
                ? 'bg-amber-400 border-white text-white'
                : 'bg-amber-100 border-amber-300 text-amber-700'
            }`}
          >
            <Star className="w-5 h-5 sm:w-6 sm:h-6 fill-amber-400 text-amber-500" />
            <span>{stars}</span>
          </BouncyButton>

          <BouncyButton
            onClick={onToggleSound}
            playTapSound={false}
            aria-label={soundEnabled ? '關閉聲音' : '開啟聲音'}
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-3 toy-btn flex items-center justify-center ${
              soundEnabled
                ? 'bg-sky-100 border-sky-300 text-sky-600'
                : 'bg-slate-200 border-slate-300 text-slate-500'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-6 h-6" strokeWidth={2.8} />
            ) : (
              <VolumeX className="w-6 h-6" strokeWidth={2.8} />
            )}
          </BouncyButton>

          {/* 長按 1.5 秒解鎖家長設定 */}
          <button
            type="button"
            onPointerDown={startHold}
            onPointerUp={() => {
              handleShortTapSettings();
              stopHold();
            }}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
            aria-label="家長設定（長按解鎖）"
            className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/85 border-3 border-slate-200 toy-btn flex items-center justify-center text-slate-500 cursor-pointer overflow-hidden"
          >
            {holdProgress > 0 && (
              <span
                style={{ height: `${Math.round(holdProgress * 100)}%` }}
                className="absolute bottom-0 left-0 right-0 bg-amber-300/60 pointer-events-none"
              />
            )}
            <Settings className="w-5 h-5 sm:w-6 sm:h-6 relative z-10" strokeWidth={2.5} />
          </button>

          {showHoldTip && (
            <div className="absolute right-0 top-16 bg-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap z-50">
              家長設定：請長按 1.5 秒開啟
            </div>
          )}
        </div>
      </header>

      {/* 主內容區 */}
      <main className="flex-1 min-h-0 w-full flex flex-col overflow-hidden relative">{children}</main>
    </div>
  );
}
