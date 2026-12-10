import { analyze } from './assets/ocrproof.js';
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from './data/samples.js';
for (const [k,s] of [['ko-bad',SAMPLE_BAD_KO],['ko-clean',SAMPLE_CLEAN_KO],['en-bad',SAMPLE_BAD_EN],['en-clean',SAMPLE_CLEAN_EN]]) {
  const r = analyze(s);
  if (!r.ok) { console.log(k, r); continue; }
  console.log(k, r.score, r.grade, r.band, 'f', r.findings.length, r.stats.highCount, r.stats.medCount, r.stats.lowCount, JSON.stringify(r.axes), 'stats', JSON.stringify({over:r.stats.over,unmeasured:r.stats.unmeasured,lowConf:r.stats.lowConf,proofOpen:r.stats.proofOpen,reworkOpen:r.stats.reworkOpen,piiOpen:r.stats.piiOpen,weak:r.stats.weakOutput,avg:r.stats.avgRow,worst:r.stats.worst,meanCer:r.stats.meanCer}));
  if (k==='ko-bad') console.log(r.findings.map(f=>`${f.code}:${f.severity}:${f.rows.join('/')}`).join('\n'));
}
