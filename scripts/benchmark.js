import { analyzeBundle } from '../src/engine.js';
import { demoBundle } from '../src/demo.js';

const runs = [];
for (let i = 0; i < 50; i++) {
  const t0 = performance.now();
  analyzeBundle(demoBundle);
  runs.push(performance.now() - t0);
}
runs.sort((a, b) => a - b);
console.log(JSON.stringify({
  iterations: runs.length,
  median_ms: Number(runs[Math.floor(runs.length/2)].toFixed(3)),
  mean_ms: Number((runs.reduce((a,b)=>a+b,0)/runs.length).toFixed(3)),
  min_ms: Number(runs[0].toFixed(3)),
  max_ms: Number(runs[runs.length-1].toFixed(3))
}, null, 2));
