import { analyze } from './assets/ocrproof.js';
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO } from './data/samples.js';
for (const [k,s] of [['bad',SAMPLE_BAD_KO],['clean',SAMPLE_CLEAN_KO]]) {
  const r=analyze(s); console.log(k, r.score, r.grade, r.band, r.findings.map(f=>f.code+':'+f.severity+':'+f.rows.join('/')).join(' | '));
}
