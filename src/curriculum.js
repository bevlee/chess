import { grandPrixLessons } from './grand-prix.js';
import { fullMorraLessons } from './morra.js';
export const lessons = [ ...grandPrixLessons, ...fullMorraLessons.map(lesson => ({...lesson, opening:'Smith–Morra Gambit'})) ];
