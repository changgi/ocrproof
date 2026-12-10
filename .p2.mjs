import { parseScript, thresholdOf, cerOf } from './assets/ocrproof.js';
for (const s of ['도면·숫자','Drawings, digits','한자·필사','한글']) console.log(s, parseScript(s), thresholdOf({scriptRaw:s}));
