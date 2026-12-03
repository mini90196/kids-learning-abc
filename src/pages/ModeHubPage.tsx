import { motion } from 'framer-motion';
import { BookOpen, Ear, Link2, Sparkles } from 'lucide-react';
import type { AppRoute, SubjectType, UserProgress } from '../data/types';
import { getItemsBySubject } from '../data';
import { BouncyButton } from '../components/BouncyButton';

interface ModeHubPageProps {
  subject: SubjectType;
  progress: UserProgress;
  onSelectMode: (route: Extract<AppRoute, 'explore' | 'listen-find' | 'bubble-pop' | 'match-connect'>) => void;
}

export function ModeHubPage({ subject, progress, onSelectMode }: ModeHubPageProps) {
  const items = getItemsBySubject(subject);
  const exploredInSubject = items.filter((item) => progress.exploredIds.includes(item.id)).length;
  const isAbc = subject === 'abc';

  const modes = [
    {
      route: 'explore' as const,
      title: '點讀字卡樂園',
      subtitle: isAbc ? '認識 A–Z 與可愛單字' : '認識 ㄅ–ㄦ 與生活例詞',
      badge: `已點讀 ${exploredInSubject} / ${items.length}`,
      gradient: 'from-[#FF9F43] to-[#FF6B6B]',
      icon: BookOpen,
      decoEmoji: isAbc ? '🦁' : '🐼',
    },
    {
      route: 'listen-find' as const,
      title: '聽音找字挑戰',
      subtitle: '仔細聽讀音，點出正確卡片！',
      badge: '5 題過關拿星星',
      gradient: 'from-[#A55EEA] to-[#EC4899]',
      icon: Ear,
      decoEmoji: '🎯',
    },
    {
      route: 'bubble-pop' as const,
      title: '戳泡泡大作戰',
      subtitle: '戳破飄浮的目標字母泡泡！',
      badge: '收集 5 顆泡泡',
      gradient: 'from-[#26DE81] to-[#0EA5E9]',
      icon: Sparkles,
      decoEmoji: '🫧',
    },
    {
      route: 'match-connect' as const,
      title: '快樂連連看',
      subtitle: isAbc ? '大小寫或可愛圖案連連看！' : '把注音和好朋友連起來！',
      badge: '4 組配對過關',
      gradient: 'from-[#4B7BEC] to-[#6366F1]',
      icon: Link2,
      decoEmoji: '🌈',
    },
  ];

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center px-4 sm:px-8 py-4 max-w-5xl w-full mx-auto overflow-y-auto no-scrollbar">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-4 sm:mb-6"
      >
        <span
          className={`inline-block px-4 py-1 rounded-full font-black text-sm sm:text-base text-white shadow-xs mb-2 ${
            isAbc ? 'bg-rose-500' : 'bg-teal-500'
          }`}
        >
          {isAbc ? 'ABC 英文樂園' : 'ㄅㄆㄇ 注音樂園'}
        </span>
        <h2 className="text-3xl sm:text-4xl font-black text-slate-800">選擇喜歡的遊戲模式！</h2>
      </motion.div>

      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {modes.map((m, idx) => {
          const Icon = m.icon;
          return (
            <motion.div
              key={m.route}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.07 }}
            >
              <BouncyButton
                onClick={() => onSelectMode(m.route)}
                className={`w-full h-full min-h-[138px] sm:min-h-[172px] rounded-[2rem] bg-gradient-to-br ${m.gradient} p-5 sm:p-6 border-4 border-white toy-card flex flex-row items-center justify-between text-left relative overflow-hidden`}
              >
                <div className="absolute -right-6 -bottom-6 w-28 h-28 rounded-full bg-white/15 pointer-events-none" />

                <div className="flex items-center gap-4 relative z-10 min-w-0">
                  <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-3xl bg-white/95 flex items-center justify-center shadow-md shrink-0">
                    <Icon className="w-9 h-9 text-slate-700" strokeWidth={2.5} />
                  </div>
                  <div className="min-w-0">
                    <div className="inline-block bg-black/15 text-white text-xs sm:text-sm font-extrabold px-3 py-0.5 rounded-full mb-1.5">
                      {m.badge}
                    </div>
                    <div className="text-2xl sm:text-2xl font-black text-white leading-tight">{m.title}</div>
                    <div className="text-white/90 font-bold text-sm sm:text-base mt-0.5">{m.subtitle}</div>
                  </div>
                </div>

                <span className="text-4xl sm:text-5xl ml-3 drop-shadow-sm select-none relative z-10 shrink-0" aria-hidden="true">
                  {m.decoEmoji}
                </span>
              </BouncyButton>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
