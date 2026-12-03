import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { audioManager } from '../services/audioManager';

interface MascotSpeakerProps {
  onSpeak: () => void;
  speaking?: boolean;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  accentColor?: string;
}

export function MascotSpeaker({
  onSpeak,
  speaking = false,
  label = '點我再聽一次',
  size = 'md',
  accentColor = '#FF9F43',
}: MascotSpeakerProps) {
  const sizeStyles = {
    sm: 'w-14 h-14',
    md: 'w-20 h-20 sm:w-24 sm:h-24',
    lg: 'w-24 h-24 sm:w-28 sm:h-28',
  }[size];

  return (
    <div className="flex flex-col items-center gap-1.5">
      <motion.button
        type="button"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.9 }}
        animate={
          speaking
            ? {
                scale: [1, 1.12, 1],
                rotate: [-4, 4, -4, 0],
              }
            : {
                y: [0, -3, 0],
              }
        }
        transition={
          speaking
            ? { duration: 0.55, repeat: Infinity }
            : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
        }
        onClick={() => {
          audioManager.unlock();
          onSpeak();
        }}
        style={{ backgroundColor: accentColor }}
        aria-label={label}
        className={`${sizeStyles} relative rounded-full border-4 border-white toy-btn flex items-center justify-center text-white cursor-pointer`}
      >
        {/* 聲波光環 */}
        {speaking && (
          <>
            <motion.span
              initial={{ scale: 1, opacity: 0.7 }}
              animate={{ scale: 1.65, opacity: 0 }}
              transition={{ duration: 0.9, repeat: Infinity }}
              style={{ borderColor: accentColor }}
              className="absolute inset-0 rounded-full border-4 pointer-events-none"
            />
            <motion.span
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: 1.4, opacity: 0 }}
              transition={{ duration: 0.9, delay: 0.28, repeat: Infinity }}
              style={{ borderColor: accentColor }}
              className="absolute inset-0 rounded-full border-4 pointer-events-none"
            />
          </>
        )}
        <Volume2 className={size === 'sm' ? 'w-7 h-7' : 'w-10 h-10 sm:w-12 sm:h-12'} strokeWidth={2.8} />
      </motion.button>
      {label && (
        <span className="text-sm sm:text-base font-bold text-slate-600 bg-white/80 px-3 py-0.5 rounded-full shadow-xs">
          {label}
        </span>
      )}
    </div>
  );
}
