// Seeded tuning table: all 14 cities, L1/L3/L5 autoplay (16 runs)
// + straight-driver L1/L5 (8 runs). Usage:
//   node sim-table.mjs shardIndex shardCount > fragment.json
//   node sim-table.mjs merge fragment*.json > sim-table.json (+ .md)
import fs from 'node:fs';
import {loadGame} from '../../../../games/slipline/tests/harness.mjs';

const BANDS = {
  escapePct: 'L1 >=35, L3 >=20, L5 >=12.5, none 0 (autoplay is a strong driver; L1 100 ok if pressure felt)',
  chase: 'chaseSecPerRun > 2 at every level (no zero-chase city)',
  spottedEscape: 'spottedEscapedPct > 0 pooled per city (escape after seen is possible)',
  straight: 'straight escapePct = 0 (no-input never free-escapes)',
  calm: 'peakBustedMedianSpotted >= 0.15 every level (pressure felt, incl. L1)',
};
function row(hooks, level, driver, runs) {
  const r = hooks.simulate({level, runs, seed: 101, driver});
  const a = r.aggregate;
  return {level, driver, runs, escapePct: a.escapePct,
    bustedPct: a.bustedPct, timeoutPct: a.timeoutPct,
    spottedRunsPct: a.spottedRunsPct,
    spottedEscapedPct: a.spottedEscapedPct,
    chaseSecPerRun: a.chaseSecPerRun, followSecPerRun: a.followSecPerRun,
    peakBustedMedianSpotted: a.peakBustedMedianSpotted,
    medianTime: a.medianTime, firstSeenMedian: a.firstSeenMedian};
}
if (process.argv[2] === 'merge') {
  const cities = [];
  for (const f of process.argv.slice(3))
    cities.push(...JSON.parse(fs.readFileSync(f, 'utf8')).cities);
  const order = ['Seattle','Toronto','Mumbai','Delhi','Bengaluru','Chennai',
    'Pondicherry','London','New York','Tokyo','Paris','Sydney',
    'Las Vegas','Dubai'];
  cities.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
  const out = {seed: 101, bands: BANDS, cities};
  fs.writeFileSync('sim-table.json', JSON.stringify(out, null, 1));
  let md = '# Slipline sim table (seed 101)\n\nBands:\n' +
    Object.entries(BANDS).map(([k, v]) => `- ${k}: ${v}`).join('\n') +
    '\n\n| City | L | esc% | bust% | t/o% | spotted% | spotted-esc% | chase s/run | peakMed | med t |\n|---|---|---|---|---|---|---|---|---|---|\n';
  for (const c of cities) for (const r of c.rows)
    md += `| ${c.name} | ${r.level}${r.driver === 'straight' ? ' straight' : ''} | ${r.escapePct} | ${r.bustedPct} | ${r.timeoutPct} | ${r.spottedRunsPct} | ${r.spottedEscapedPct} | ${r.chaseSecPerRun} | ${r.peakBustedMedianSpotted} | ${r.medianTime} |\n`;
  fs.writeFileSync('sim-table.md', md);
  console.log(md);
} else {
  const shard = +process.argv[2] || 0, shards = +process.argv[3] || 1;
  const {hooks} = loadGame();
  const cities = hooks.registry.filter((_, i) => i % shards === shard);
  const out = [];
  for (const c of cities) {
    hooks.loadMapById(c.id);
    const rows = [];
    for (const level of [1, 3, 5]) rows.push(row(hooks, level, 'autoplay', 16));
    for (const level of [1, 5]) rows.push(row(hooks, level, 'straight', 8));
    out.push({id: c.id, name: c.shortLabel, rows});
    console.error('done', c.id);
  }
  console.log(JSON.stringify({cities: out}));
}
