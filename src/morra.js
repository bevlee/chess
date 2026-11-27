import { Chess } from 'chess.js';

// Original teaching notes. These are illustrative continuations, not forced best-move solutions.
const accepted = ['e4','c5','d4','cxd4','c3','dxc3','Nxc3'];
const definitions = [
  {
    id: 'offer', title: 'Make the offer', theme: 'Development over material',
    setup: ['e4','c5','d4','cxd4'],
    overview: 'Offer the c-pawn to clear lines and bring a knight into the game. Your investment is a pawn; your opportunity is faster development.',
    watch: 'An extra tempo is useful only if you use it. Repeated moves with the same piece can give Black time to catch up.',
    moves: [
      ['c3', 'Offer the c-pawn. If Black takes, you can develop your knight while recapturing.', ['c2','c3']],
      ['dxc3', 'Black accepts the gambit. This is one possible response; Black can also decline.', ['d4','c3']],
      ['Nxc3', 'Recapture with development. White is a pawn down, with both central files cleared of White’s c- and d-pawns.', ['b1','c3']],
      ['Nc6', 'Black develops and prepares to contest the centre. The gambit does not force Black into passive play.', ['b8','c6']],
    ],
    takeaway: 'The point is to develop quickly and coordinate pieces, not to win the pawn back immediately.',
  },
  {
    id: 'develop', title: 'Build your attacking team', theme: 'Coordination before sacrifice',
    setup: [...accepted, 'Nc6'],
    overview: 'Use a typical accepted position to practise developing, securing your king, and placing a rook on the open d-file.',
    watch: 'Bc4 puts pressure toward f7, but pressure is not proof of a winning sacrifice. Count defenders and check the reply.',
    moves: [
      ['Nf3', 'Develop toward the centre and bring castling closer.', ['g1','f3']],
      ['d6', 'Black reinforces the centre and opens a diagonal for the c8 bishop.', ['d7','d6']],
      ['Bc4', 'Develop with an eye on f7. You still need more pieces involved before launching an attack.', ['f1','c4']],
      ['e6', 'Black blocks the bishop’s diagonal toward f7 and prepares further development.', ['e7','e6']],
      ['O-O', 'Secure your king. The rook is now ready to join the central play.', ['e1','g1']],
      ['Nf6', 'Black develops with pressure on e4. Always inspect what the opponent’s last move changed.', ['g8','f6']],
      ['Qe2', 'Support e4 and clear d1 for a rook. This is an illustrative developing plan, not the only playable move.', ['d1','e2']],
      ['Be7', 'Black prepares to castle. Your lead in activity is temporary.', ['f8','e7']],
      ['Rd1', 'Use the open d-file to put pressure on d6. Look for ways to improve your remaining pieces.', ['f1','d1']],
    ],
    takeaway: 'Development, king safety, and central pressure create the conditions for tactics. No sacrifice is required just because you played a gambit.',
  },
  {
    id: 'declined', title: 'When Black says no', theme: 'Change the plan',
    setup: ['e4','c5','d4','cxd4','c3','Nf6'],
    overview: 'Black declines with ...Nf6, attacking e4. Adapt to central play rather than trying to force an accepted-gambit attack.',
    watch: 'After the central pawns change, reassess the position. Familiar piece placements may serve a different purpose.',
    moves: [
      ['e5', 'Gain space and attack the knight while resolving the immediate pressure on e4.', ['e4','e5']],
      ['Nd5', 'Black’s knight takes a central square. Prepare to develop around it.', ['f6','d5']],
      ['Nf3', 'Develop a piece before recovering the pawn. This move order is a sample continuation.', ['g1','f3']],
      ['Nc6', 'Black brings another piece into the fight for the centre.', ['b8','c6']],
      ['cxd4', 'Recover the pawn and build the d4–e5 centre. Material is level: this is no longer a pawn-down Morra attack.', ['c3','d4']],
      ['d6', 'Black challenges the base of your centre and opens development. Decide how to handle that tension.', ['d7','d6']],
    ],
    takeaway: 'Recognize the structure you actually reached. A declined Morra can transpose into Alapin-type positions.',
  },
  {
    id: 'defence', title: 'Read the counterattack', theme: 'The Siberian warning',
    setup: [...accepted,'Nc6','Nf3','e6','Bc4','Qc7','O-O','Nf6','Qe2','Ng4'],
    overview: 'Black’s queen on c7 and knight on g4 create threats against h2. Look at the opponent’s threats before choosing your attack.',
    watch: 'The tempting 9.h3? allows ...Nd4!, exploiting the queen’s diagonal toward h2. Our lesson demonstrates the trap, then lets you return and explore a different defence.',
    moves: [
      ['h3', 'Demonstration of a mistake: this attacks the knight but overlooks Black’s forcing counterplay. Do not memorize this as a recommended move.', ['h2','h3']],
      ['Nd4', 'Black’s c6 knight attacks the queen and offers a poisoned capture. The f3 knight is an important defender of h2.', ['c6','d4']],
      ['Nxd4', 'Demonstration of a second mistake: the f3 knight leaves its defensive post, allowing mate.', ['f3','d4']],
      ['Qh2#', 'The queen reaches h2 along c7–d6–e5–f4–g3–h2, supported by the g4 knight. Checkmate.', ['c7','h2']],
    ],
    takeaway: 'A threat to your opponent’s piece is not necessarily a defence against their attack. Rewind and explore 9.Bf4 as a candidate, checking it with Stockfish.',
  },
];
export const morraLessons = definitions.map(definition => {
  const game = new Chess();
  for (const san of definition.setup) game.move(san);
  const startFen = game.fen();
  const steps = definition.moves.map(([san, explanation, arrow]) => {
    const before = game.fen();
    const move = game.move(san);
    return { san: move.san, before, after: game.fen(), explanation, arrow, color: move.color, from: move.from, to: move.to };
  });
  return { ...definition, startFen, steps };
});
export function lessonProgress(lesson, fen) {
  const index = lesson.steps.findIndex(step => step.before === fen);
  if (index >= 0) return { index, step: lesson.steps[index], complete: false, offLine: false };
  if (fen === lesson.steps.at(-1).after) return { index: lesson.steps.length, step: null, complete: true, offLine: false };
  return { index: -1, step: null, complete: false, offLine: true };
}

const introduction = {
  e4: 'Occupy the centre and open diagonals for the queen and king’s bishop.',
  c5: 'Black chooses the Sicilian, contesting d4 from the side.',
  d4: 'Challenge the centre immediately. In this repertoire, White intends to offer a pawn for development.',
  cxd4: 'Black exchanges the c-pawn for White’s d-pawn. White now chooses how to respond.',
  c3: 'Offer the c-pawn so that a capture can be met by developing the b1 knight.',
  dxc3: 'Black accepts the pawn offer. White gains a developing recapture.',
  Nxc3: 'Recapture while developing. White is a pawn down and must use the lead in activity.',
  Nc6: 'Black develops a knight toward the centre.',
  Nf3: 'Develop a knight toward the centre; for White, this also prepares castling.',
  d6: 'Black supports the centre and opens the c8 bishop’s diagonal.',
  Bc4: 'Develop the bishop toward f7, while remembering that a target is not yet a winning attack.',
  e6: 'Black restricts the bishop’s diagonal and prepares development.',
  Qc7: 'Black places the queen on a diagonal toward h2. Reassess this diagonal as pieces move.',
  'O-O': 'White secures the king and brings the rook toward central play.',
  Qe2: 'Support e4 and free d1 for a rook.',
  Ng4: 'Black creates pressure toward h2. Check threats before continuing an attack.',
};

// Full introductory passes begin at move one, rather than dropping the learner into a tabiya.
export const fullMorraLessons = morraLessons.map(lesson => {
  const game = new Chess();
  const setupSteps = lesson.setup.map(san => {
    const before = game.fen(), move = game.move(san);
    return { san: move.san, before, after: game.fen(), explanation: introduction[san] || 'Develop and reassess the centre.', arrow: [move.from,move.to], color: move.color, from: move.from, to: move.to };
  });
  return { ...lesson, startFen: new Chess().fen(), steps: [...setupSteps, ...lesson.steps] };
});
