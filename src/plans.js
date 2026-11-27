import { morraLessons } from './morra.js';
import { grandPrixLessons } from './grand-prix.js';
const lesson = id => morraLessons.find(item => item.id === id);
export const planQuestions = {
  ...Object.fromEntries(grandPrixLessons.map(lesson => [lesson.id, lesson.questions])),
  offer: [
    { fen: lesson('offer').steps[2].after, question: 'You have accepted a pawn deficit. What is the purpose of your next phase?',
      answers: [
        { text: 'Develop quickly and coordinate pressure on central lines.', correct: true, explanation: 'The developing recapture is part of the compensation. Bring pieces out and secure your king before looking for concrete tactics.' },
        { text: 'Move the queen repeatedly until the missing pawn is recovered.', correct: false, explanation: 'Recovering material is not worth automatically spending your development lead. Inspect concrete opportunities without making pawn recovery your only goal.' },
        { text: 'Exchange pieces whenever possible to reach an endgame.', correct: false, explanation: 'With a pawn deficit, automatic exchanges can reduce the activity that compensates for it. Each exchange needs a concrete reason.' },
      ] },
  ],
  develop: [
    { fen: lesson('develop').steps[3].after, question: 'Black has played ...e6, blocking your bishop’s diagonal. Which plan best fits this lesson?',
      answers: [
        { text: 'Sacrifice on f7 immediately because the bishop is on c4.', correct: false, explanation: 'The pawn on e6 blocks the diagonal. The familiar bishop placement alone does not justify a sacrifice.' },
        { text: 'Secure the king, support the centre, and bring a rook to d1.', correct: true, explanation: 'These preparations coordinate your pieces and make use of the open d-file. They create pressure without assuming a sacrifice works.' },
        { text: 'Start a queenside pawn storm before developing further.', correct: false, explanation: 'That does not address king safety or use the open central lines in this position. First connect the pieces already available for central play.' },
      ] },
    { fen: lesson('develop').steps.at(-1).after, question: 'Your rook has reached d1. What should guide the search for your next idea?',
      answers: [
        { text: 'Assume a mating attack must now exist.', correct: false, explanation: 'A useful rook placement is not evidence of a forced mate. Check the actual defenders and forcing replies.' },
        { text: 'Repeat the same rook move until Black makes a mistake.', correct: false, explanation: 'Repeating a piece without a purpose gives Black time to consolidate. Look for useful improvements and concrete threats.' },
        { text: 'Assess pressure on d6, improve coordination, and check Black’s counterplay.', correct: true, explanation: 'The d-file offers a concrete target, but you must combine that pressure with development and attention to the opponent’s threats.' },
      ] },
  ],
  declined: [
    { fen: lesson('declined').steps[4].after, question: 'You have recovered the pawn and reached a d4–e5 centre. What has changed?',
      answers: [
        { text: 'Material is level; develop and maintain or use the centre while watching pawn breaks.', correct: true, explanation: 'This position calls for central decisions. It is no longer a pawn-down accepted Morra where compensation is the central concern.' },
        { text: 'You are still a pawn down, so you must attack immediately.', correct: false, explanation: 'Count the material again. The pawn has been recovered; the old justification for urgent compensation no longer applies.' },
        { text: 'Black’s knight guarantees that your centre cannot be challenged.', correct: false, explanation: 'The centre can still be challenged by pawn breaks and piece pressure. Space is an asset to manage, not a permanent guarantee.' },
      ] },
  ],
  defence: [
    { fen: lesson('defence').startFen, question: 'Black has a queen on c7 and knight on g4. What should you investigate before chasing the knight?',
      answers: [
        { text: 'Whether Black’s knight is attacked by a pawn yet.', correct: false, explanation: 'Chasing a piece is not enough. You need to calculate whether the opponent has a forcing threat that takes priority.' },
        { text: 'Threats against h2, the c7–h2 diagonal, and the f3 knight’s defensive role.', correct: true, explanation: 'These features explain the Siberian trap. A move that removes the f3 knight or opens the diagonal can change the king’s safety.' },
        { text: 'Only your own attacking chances on f7.', correct: false, explanation: 'Ignoring the opponent’s threat is precisely what makes the trap dangerous. Reassess king safety before pursuing your attack.' },
      ] },
  ],
};
export function assessPlan(question, index) {
  const answer = question.answers[index];
  return answer ? { correct: answer.correct, explanation: answer.explanation } : null;
}
