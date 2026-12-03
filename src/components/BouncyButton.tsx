import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { sfx } from '../services/sfx';
import { audioManager } from '../services/audioManager';

interface BouncyButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'> {
  children: ReactNode;
  playTapSound?: boolean;
  className?: string;
}

export function BouncyButton({
  children,
  playTapSound = true,
  className = '',
  onClick,
  ...rest
}: BouncyButtonProps) {
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.93, y: 3 }}
      transition={{ type: 'spring', stiffness: 520, damping: 24 }}
      onClick={(e) => {
        audioManager.unlock();
        if (playTapSound) {
          sfx.playTap();
        }
        onClick?.(e);
      }}
      className={`cursor-pointer select-none focus:outline-none ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
