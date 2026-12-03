import confetti from 'canvas-confetti';

export function fireSmallConfetti() {
  confetti({
    particleCount: 45,
    spread: 70,
    origin: { y: 0.62 },
    colors: ['#FF6B6B', '#FECA57', '#48DBFB', '#1DD1A1', '#FF9FF3'],
    disableForReducedMotion: true,
  });
}

export function firePartyConfetti() {
  const colors = ['#FF6B6B', '#FECA57', '#48DBFB', '#1DD1A1', '#A55EEA', '#FF9F43'];
  confetti({
    particleCount: 70,
    angle: 60,
    spread: 65,
    origin: { x: 0.1, y: 0.65 },
    colors,
    disableForReducedMotion: true,
  });
  confetti({
    particleCount: 70,
    angle: 120,
    spread: 65,
    origin: { x: 0.9, y: 0.65 },
    colors,
    disableForReducedMotion: true,
  });
}
