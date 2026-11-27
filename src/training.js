import { lessonProgress } from './morra.js';

export function assessMove(lesson, fen, mode, from, to, promotion) {
  const progress = lessonProgress(lesson, fen);
  if (mode === 'plans') return { accepted: false, message: 'Choose a plan below; the board stays on the question position.' };
  if (mode === 'explore') return { accepted: true };
  if (!progress.step) return { accepted: false, message: 'This line is finished. Start another pass or switch to exploration.' };
  if (progress.step.from === from && progress.step.to === to && !promotion) return { accepted: true, step: progress.step };
  return { accepted: false, message: mode === 'learn'
    ? `For this guided line, play ${progress.step.san}. ${progress.step.explanation}`
    : 'That is not the move in this lesson’s line. The position is unchanged; try again. Other legal moves may also be playable.' };
}
