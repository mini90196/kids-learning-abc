import { motion } from 'framer-motion';

interface WordIllustrationProps {
  emoji: string;
  color: string;
  softBg: string;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

const SIZE_MAP = {
  sm: 'w-14 h-14 text-3xl',
  md: 'w-20 h-20 text-5xl',
  lg: 'w-28 h-28 sm:w-32 sm:h-32 text-6xl sm:text-7xl',
};

export function WordIllustration({
  emoji,
  color,
  softBg,
  size = 'md',
  animated = false,
}: WordIllustrationProps) {
  return (
    <motion.div
      animate={
        animated
          ? {
              y: [0, -6, 0],
              rotate: [-2, 2, -2],
            }
          : undefined
      }
      transition={
        animated
          ? {
              duration: 2.6,
              repeat: Infinity,
              ease: 'easeInOut',
            }
          : undefined
      }
      style={{
        backgroundColor: softBg,
        borderColor: `${color}55`,
      }}
      className={`${SIZE_MAP[size]} rounded-full border-4 flex items-center justify-center shadow-inner shrink-0 relative`}
    >
      <span role="img" aria-hidden="true" className="drop-shadow-sm select-none leading-none">
        {emoji}
      </span>
    </motion.div>
  );
}
