import { Chess } from 'chess.js';

// Original, illustrative teaching continuations. Opponent replies are selected examples,
// not forced moves or a claim of a complete theoretical repertoire.
const definitions = [
  {
    id: 'gp-fianchetto', opening: 'Grand Prix Attack', title: 'Prepare the kingside attack', theme: 'Against ...g6 and ...Bg7',
    overview: 'Black fianchettoes. Build your pieces, secure your king, then bring the queen toward the kingside. Prepare an attack rather than assuming one already works.',
    watch: 'The f-pawn advance weakens your own king too. Before f5 or a sacrifice, check central breaks, the defenders, and whether your pieces can join the attack.',
    takeaway: 'The e4–f4 centre supports an attacking setup. Development, king safety and queen coordination come before a concrete decision about f5.',
    moves: [
      ['e4','Take central space and open the king’s bishop’s diagonal.'],
      ['c5','Black chooses the Sicilian, contesting d4 from the side.'],
      ['Nc3','Develop and support e4 while keeping the f-pawn free to advance.'],
      ['Nc6','Black develops and adds control over d4.'],
      ['f4','Establish the Grand Prix setup. The pawn supports e5 and may later advance to f5; it also exposes diagonals near your king.'],
      ['g6','Black prepares a bishop on g7, influencing the long diagonal.'],
      ['Nf3','Develop, support e5 and prepare kingside castling.'],
      ['Bg7','Black completes the fianchetto. Watch the bishop’s diagonal as the centre changes.'],
      ['Bb5','Develop actively and put pressure on the c6 knight. The bishop is not pinning it yet: Black’s d7 pawn blocks the line to the king.'],
      ['d6','Black supports central squares and opens the c8 bishop’s diagonal. The c6 knight is now pinned to the king until Black castles or breaks the line.'],
      ['O-O','Secure the king and place the rook on the f-file behind the advanced f-pawn.'],
      ['e6','Black prepares development and can look for a future ...d5 break.'],
      ['d3','Support e4 and open your c1 bishop’s diagonal. Do not neglect the centre while planning a wing attack.'],
      ['Nge7','Black develops the g8 knight without obstructing the g7 bishop.'],
      ['Qe1','Begin the queen transfer toward h4. In this position e1 is free and the diagonal e1–f2–g3–h4 is clear.'],
      ['O-O','Black secures the king; your next decisions must take its defenders and central counterplay into account.'],
      ['Qh4','Bring the queen closer to the kingside. This creates possibilities; it does not prove that f5 or a sacrifice wins.'],
    ],
    quizzes: [
      { after: 9, question: 'Black has completed a fianchetto and played ...d6. What should guide White’s next phase?', answers: [
        ['Sacrifice on f7 immediately because the bishop has developed.',false,'A developed bishop is not enough to justify a sacrifice. White’s king is still in the centre, and you must calculate the actual defenders.'],
        ['Castle, support e4 with d3, and coordinate the queen before committing to an attack.',true,'These preparations improve king safety and coordination. They give a later pawn break or tactical idea more support.'],
        ['Ignore the centre and move only kingside pawns.',false,'Black can challenge the centre. A wing attack needs a stable enough centre and pieces able to join it.'],
      ]},
      { after: 16, question: 'The queen has reached h4. What is the goal now?', answers: [
        ['Assess a possible f5 break, the available attackers, and Black’s central counterplay.',true,'The setup gives you a candidate plan. Calculate whether opening lines helps your pieces and inspect what Black can do in the centre.'],
        ['Play f5 regardless of Black’s next move.',false,'A thematic move still needs a positional and tactical justification. New threats or changes in the centre can make another move more urgent.'],
        ['Assume the queen alone can force checkmate.',false,'The queen needs support. Count the defenders, find their replies and improve the remaining pieces before assuming an attack succeeds.'],
      ]},
    ],
  },
  {
    id: 'gp-centre', opening: 'Grand Prix Attack', title: 'When Black takes central space', theme: 'Against ...e6 and ...d5–d4',
    overview: 'Black challenges the centre early and then advances to d4. Adapt your knight and bishop development to this structure instead of forcing the previous lesson’s setup.',
    watch: 'After ...d4 the c3 knight is attacked. Do not spend a move on a kingside plan while leaving that knight hanging. The ...d4 advance is one sample response, not Black’s only choice.',
    takeaway: 'Recognize the threat first. A space-gaining central advance can require a knight retreat and a different bishop setup before you resume attacking plans.',
    moves: [
      ['e4','Take central space and open lines for development.'],
      ['c5','Black responds with the Sicilian.'],
      ['Nc3','Develop and keep the option of an early f4.'],
      ['e6','Black prepares ...d5 to challenge your central pawn.'],
      ['f4','Choose the Grand Prix setup. This does not prevent Black from playing in the centre.'],
      ['d5','Black immediately contests e4. Reassess the centre instead of assuming a quiet buildup.'],
      ['Nf3','Develop and support central squares. This is our selected continuation; central exchanges are another topic.'],
      ['d4','Black gains space and attacks the c3 knight. Deal with that immediate threat.'],
      ['Ne2','Move the attacked knight to safety and keep it available for later manoeuvres. It also occupies e2, so plan development around that square.'],
      ['Nc6','Black develops behind the space-gaining pawn.'],
      ['d3','Reinforce e4 and develop around the advanced d4 pawn. The centre is more closed than in an open Sicilian.'],
      ['Nf6','Black develops and increases pressure on e4.'],
      ['g3','Prepare a fianchetto: your f1 bishop can develop to g2 rather than copying Bb5 from the other lesson.'],
      ['Be7','Black develops and prepares castling.'],
      ['Bg2','Develop the bishop and prepare to castle. Its long diagonal is currently blocked by your f3 knight, with your e4 pawn also on that diagonal, so do not assume immediate pressure.'],
      ['O-O','Black secures the king. The central space advantage remains a feature to manage.'],
      ['O-O','Secure your own king. From here, reassess piece manoeuvres and pawn breaks rather than blindly repeating the other line’s queen transfer.'],
    ],
    quizzes: [
      { after: 7, question: 'Black has just played ...d4. Which goal takes priority?', answers: [
        ['Transfer the queen toward h4 immediately.',false,'Your c3 knight is attacked. A familiar attacking manoeuvre does not take priority over losing a piece.'],
        ['Push another kingside pawn because the Grand Prix is an attacking opening.',false,'An opening label does not remove immediate threats. First address the attack on the c3 knight.'],
        ['Save the c3 knight and adapt development to the new central structure.',true,'The pawn attacks c3. Our line uses Ne2, then prepares a different bishop setup while maintaining the centre.'],
      ]},
      { after: 16, question: 'Why did this line develop the bishop to g2 rather than follow the other lesson’s Bb5 setup?', answers: [
        ['The bishop on g2 guarantees an immediate winning attack.',false,'The bishop’s diagonal is blocked by the f3 knight, with the e4 pawn also on that diagonal. Development and potential are not the same as an immediate tactical win.'],
        ['The changed centre required a knight retreat and a coordinated alternative development plan.',true,'...d4 forced a response. We developed around the resulting structure, completed a fianchetto and secured the king before choosing further plans.'],
        ['All Grand Prix positions require exactly the same piece placement.',false,'Black’s central choices change the available squares and priorities. Recognizing that difference is the point of this lesson.'],
      ]},
    ],
  },
];
export const grandPrixLessons = definitions.map(definition => {
  const game = new Chess(), startFen = game.fen();
  const steps = definition.moves.map(([san,explanation]) => {
    const before = game.fen(), move = game.move(san);
    return {san:move.san,before,after:game.fen(),explanation,arrow:[move.from,move.to],color:move.color,from:move.from,to:move.to};
  });
  const questions = definition.quizzes.map(quiz => ({fen:steps[quiz.after].after,question:quiz.question,answers:quiz.answers.map(([text,correct,explanation])=>({text,correct,explanation}))}));
  return {...definition,startFen,steps,questions};
});
