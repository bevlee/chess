// Auto-play is a lesson partner: it follows the selected line, not an engine bot.
export function shouldAutoReply(mode, autoOpponent, step) {
  return autoOpponent && (mode === 'learn' || mode === 'recall') && step?.color === 'b';
}
