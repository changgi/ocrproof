import { analyze } from './assets/ocrproof.js';
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from './data/samples.js';
for (const [k,s] of [['bad',SAMPLE_BAD_KO],['clean',SAMPLE_CLEAN_KO],['en',SAMPLE_BAD_EN],['enc',SAMPLE_CLEAN_EN]]) {
  const r=analyze(s); console.log(k, r.score, r.grade, r.band, 'f',r.findings.length, r.stats.highCount, r.stats.medCount, r.stats.lowCount, JSON.stringify(r.axes), JSON.stringify({over:r.stats.over,unm:r.stats.unmeasured,low:r.stats.lowConf,proof:r.stats.proofOpen,rework:r.stats.reworkOpen,pii:r.stats.piiOpen,weak:r.stats.weakOutput,avg:r.stats.avgRow,worst:r.stats.worst,mean:r.stats.meanCer}));
}
