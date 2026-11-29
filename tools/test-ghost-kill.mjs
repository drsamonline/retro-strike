#!/usr/bin/env node
// The ghost's enemies DIE when they died — the test for the death tick v1.4.7 records.
//
//   node tools/test-ghost-kill.mjs
//
// v1.4.6 gave every recorded enemy a track, so the replay's cast moves. But the
// window was still a fixed GHOST_LIFE from birth: an enemy you killed in half a
// second stood on the replay's field for six, so a fight cleared quickly replayed
// as one that never ended. ghostKill() stamps the tick the enemy left the field,
// and ghostEnemiesAt() now ends that enemy's window at its own death.
//
// This test lifts the shipped functions OUT of src/retro-strike.html and runs them
// as shipped (not a copy):
//   1. ghostKill() stamps the tick, on the spawn clock
//   2. it refuses junk, a second death, and a death before the spawn
//   3. a killed enemy leaves the replay at its own death, not at GHOST_LIFE
//   4. an enemy never killed still gets the full GHOST_LIFE window (a record from
//      before this build, or one still alive when the run ended)
//   5. a death later than GHOST_LIFE does not extend the window
//   6. the shipped source really wires it: die() stamps, and the draw still asks
//      ghostEnemiesAt()
//   7. five mutations of the shipped code are all RED, so the assertions bite
//
// Zero dependencies.

import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = readFileSync(resolve(root, 'src/retro-strike.html'), 'utf8');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('PASS  ' + name + (extra ? '  (' + extra + ')' : '')); }
  else { fail++; console.log('FAIL  ' + name + (extra ? '  (' + extra + ')' : '')); }
}

const near = (a, b) => Math.abs(a - b) < 1e-9;

function liftFn(src, header) {
  const at = src.indexOf(header);
  if (at < 0) return null;
  let i = src.indexOf('{', at), depth = 0;
  for (; i < src.length; i++) {
    const c = src[i];
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) return src.slice(at, i + 1); }
  }
  return null;
}

const CONSTS = SRC.match(/var GHOST_DT = [^\n]*/);
const F = {
  tick: liftFn(SRC, 'function ghostTick('),
  rec: liftFn(SRC, 'function recordGhostSpawn('),
  spawnFor: liftFn(SRC, 'function ghostSpawnFor('),
  step: liftFn(SRC, 'function recordGhostStep('),
  kill: liftFn(SRC, 'function ghostKill('),
  at: liftFn(SRC, 'function ghostAt('),
  enemies: liftFn(SRC, 'function ghostEnemiesAt(')
};

function build(parts) {
  const ctx = { isFinite, Math, String, Array, console };
  vm.createContext(ctx);
  vm.runInContext(parts.consts + '\n' + parts.tick + '\n' + parts.rec + '\n' + parts.spawnFor + '\n' +
    parts.step + '\n' + parts.kill + '\n' + parts.at + '\n' + parts.enemies +
    '\nthis.G = { ghostTick, recordGhostSpawn, ghostSpawnFor, recordGhostStep, ghostKill, ghostAt, ghostEnemiesAt, GHOST_DT, GHOST_CAP, GHOST_LIFE };', ctx);
  return ctx.G;
}

ok('the shipped helpers were found',
   !!CONSTS && Object.values(F).every(Boolean),
   [!!CONSTS, ...Object.values(F).map(Boolean)].join('/'));

const G = build({ consts: CONSTS[0], ...F });
const { ghostTick, ghostSpawnFor, recordGhostStep, ghostKill, ghostAt, ghostEnemiesAt,
        GHOST_DT, GHOST_LIFE } = G;

// ---- 1. ghostKill stamps the tick ----------------------------------------
const l1 = [];
const e1 = ghostSpawnFor(l1, 2.0, 'grunt', 0, 0);
ok('a fresh spawn carries no death', e1.dead === undefined);
ghostKill(e1, 2.63);
ok('a death is stamped on the tick, not the raw time',
   e1.dead === ghostTick(2.63) && near(e1.dead, 2.8), String(e1.dead));
ok('ghostKill returns the entry', ghostKill(ghostSpawnFor([], 0, 'g', 0, 0), 0) !== null);
ok('a null entry is a no-op, not a throw', ghostKill(null, 1) === null);

// ---- 2. the refusals -----------------------------------------------------
const l2 = [];
const e2 = ghostSpawnFor(l2, 2.0, 'tank', 0, 0);
ghostKill(e2, NaN);
ghostKill(e2, -1);
ghostKill(e2, Infinity);
ok('junk times are refused, not stamped', e2.dead === undefined);
const l3 = [];
const e3 = ghostSpawnFor(l3, 4.0, 'grunt', 0, 0);
ghostKill(e3, 5.0);
const firstDeath = e3.dead;
ghostKill(e3, 9.0);
ok('a second death is refused — the first is the true one',
   e3.dead === firstDeath && near(e3.dead, ghostTick(5.0)), String(e3.dead));
const l4 = [];
const e4 = ghostSpawnFor(l4, 8.0, 'grunt', 0, 0);
ghostKill(e4, 4.0);
ok('a death before the spawn is refused, so a window cannot rewind',
   e4.dead === undefined);

// ---- 3. a killed enemy leaves at its own death ---------------------------
const ghKill = { spawns: [
  { t: 2.0, type: 'grunt', x: 0, z: 0, path: [{ t: 2.0, x: 0, z: 0 }, { t: 2.4, x: 1, z: 0 }], dead: 3.2 }
] };
ok('alive between its spawn and its death', ghostEnemiesAt(ghKill, 2.4).length === 1);
ok('gone at exactly its death', ghostEnemiesAt(ghKill, 3.2).length === 0);
ok('gone after its death, though GHOST_LIFE is not up',
   ghostEnemiesAt(ghKill, 5.0).length === 0 && 5.0 < 2.0 + GHOST_LIFE);
ok('still on the field one tick before its death', ghostEnemiesAt(ghKill, 3.19).length === 1);
ok('it is reported where it was at t while alive',
   (() => { const w = ghostEnemiesAt(ghKill, 2.4); return w.length === 1 && near(w[0].x, 1); })());

// ---- 4. an enemy never killed keeps the full window ----------------------
const ghLive = { spawns: [
  { t: 2.0, type: 'boss', x: 0, z: 0 },
  { t: 4.4, type: 'runner', x: 2, z: 2 }
] };
ok('a spawn with no death still gets GHOST_LIFE',
   ghostEnemiesAt(ghLive, 2.0 + GHOST_LIFE - 0.01).some(s => s.t === 2.0));
ok('and is gone at exactly its expiry',
   ghostEnemiesAt(ghLive, 2.0 + GHOST_LIFE).every(s => s.t !== 2.0));
ok('a mixed record: the killed one is gone, the live one stays',
   (() => { const w = ghostEnemiesAt({ spawns: [
      { t: 2.0, type: 'g', x: 0, z: 0, dead: 2.8 },
      { t: 2.0, type: 'b', x: 5, z: 5 }
    ] }, 4.0); return w.length === 1 && w[0].type === 'b'; })());

// ---- 5. a death past GHOST_LIFE does not extend the window ---------------
ok('a death later than GHOST_LIFE leaves the window at GHOST_LIFE',
   ghostEnemiesAt({ spawns: [{ t: 2.0, type: 'g', x: 0, z: 0, dead: 99 }] }, 2.0 + GHOST_LIFE).length === 0);
ok('a life override still caps a death that comes later',
   ghostEnemiesAt({ spawns: [{ t: 2.0, type: 'g', x: 0, z: 0, dead: 99 }] }, 3.0, 0.5).length === 0);

// ---- 6. the shipped source really wires it ------------------------------
ok('die() stamps the ghost entry',
   /function die\(e, i\) \{[\s\S]{0,200}if \(e\.ghost\) ghostKill\(e\.ghost, ghostT\);/.test(SRC));
ok('the stamp happens on the same clock as the spawns and the track',
   SRC.includes('ghostKill(e.ghost, ghostT)') && SRC.includes('recordGhostStep(ghostWaves, en.ghost, ghostT, en.x, en.z)'));
ok('the draw still asks which enemies are live', SRC.includes('ghostEnemiesAt(GHOST, ghostT)'));
ok('the death is saved with the spawns', /spawns: ghostWaves/.test(SRC));
ok('the window ends at the death when there is one',
   SRC.includes('end = (s.dead !== undefined && s.dead < s.t + L) ? s.dead : s.t + L;'));

// ---- 7. five mutations, all red ----------------------------------------
function mutation(label, edit, predicate) {
  const parts = { consts: CONSTS[0], ...F };
  parts[edit.field] = parts[edit.field].replace(edit.find, edit.replace);
  let flipped;
  try {
    const g = build(parts);
    flipped = !predicate(g);
  } catch (e) { flipped = true; }
  ok('mutation is RED: ' + label, flipped);
}

mutation('the death window is ignored (the old fixed life)',
  { field: 'enemies', find: 'end = (s.dead !== undefined && s.dead < s.t + L) ? s.dead : s.t + L;', replace: 'end = s.t + L;' },
  g => g.ghostEnemiesAt({ spawns: [{ t: 2.0, type: 'g', x: 0, z: 0, dead: 2.8 }] }, 4.0).length === 0);

mutation('a death is allowed to extend the window',
  { field: 'enemies', find: 'end = (s.dead !== undefined && s.dead < s.t + L) ? s.dead : s.t + L;', replace: 'end = (s.dead !== undefined) ? s.dead : s.t + L;' },
  g => g.ghostEnemiesAt({ spawns: [{ t: 2.0, type: 'g', x: 0, z: 0, dead: 99 }] }, 2.0 + g.GHOST_LIFE).length === 0);

mutation('a death before the spawn is accepted',
  { field: 'kill', find: 'if (!(tk >= entry.t)) return entry;', replace: '' },
  g => { const e = g.ghostSpawnFor([], 8.0, 'g', 0, 0); g.ghostKill(e, 4.0); return e.dead === undefined; });

mutation('a second death overwrites the first',
  { field: 'kill', find: 'if (entry.dead !== undefined) return entry;', replace: '' },
  g => { const e = g.ghostSpawnFor([], 4.0, 'g', 0, 0); g.ghostKill(e, 5.0); g.ghostKill(e, 9.0);
         return Math.abs(e.dead - 5.0) < 1e-9; });

mutation('a negative time is stamped as the birth tick',
  { field: 'kill', find: 'if (!isFinite(t) || t < 0) return entry;', replace: '' },
  g => { const e = g.ghostSpawnFor([], 0, 'g', 0, 0); g.ghostKill(e, -1); return e.dead === undefined; });

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
