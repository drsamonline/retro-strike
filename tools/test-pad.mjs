#!/usr/bin/env node
// Controller remap — the test for what a BIND is allowed to take.
//
//   node tools/test-pad.mjs
//
// Settings → CONTROLLER: REMAP accepted any button on the pad. Four of them are
// never free — A and B confirm and cancel in every menu, the d-pad moves between
// rows — and the four remappable actions own the rest, so a bind could take a job
// away from the game: fire on 9 (Start) left PAUSE unreachable, and swap on 7 (RT)
// made one press fire AND swap. The only way back was RESET ALL DATA, which throws
// away the runs too.
//
// padBindProblem(action, btn, pad) is the gate. It is lifted OUT of
// src/retro-strike.html and run here as the shipped function:
//   1. the four menu buttons are refused for every action, by name
//   2. a button another action already holds is refused, by that action's name
//   3. a free button is accepted for every action
//   4. rebinding an action to its own button is not a clash
//   5. a refusal never mutates the pad it was asked about
//   6. the OLD path really did put two jobs on one button, so this is a fix
//   7. the shipped capture branch asks the gate and stays open on a refusal
//   8. the pad the gate is given is the pad the game ships, and it has no clash
//   9. docs/CONTROLS.md claims no button the game never reads, and the numbers it
//      prints are the shipped defaults (a doc that promises RB for fire was wrong:
//      pollPad reads SET.pad.fire, and that is one button)
//
// Zero dependencies.

import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = readFileSync(resolve(root, 'src/retro-strike.html'), 'utf8');
const DOC = readFileSync(resolve(root, 'docs/CONTROLS.md'), 'utf8');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('PASS  ' + name + (extra ? '  (' + extra + ')' : '')); }
  else { fail++; console.log('FAIL  ' + name + (extra ? '  (' + extra + ')' : '')); }
}

// ---- lift the shipped gate ---------------------------------------------------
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

const fnText = liftFn(SRC, 'function padBindProblem(');
ok('padBindProblem() is in the shipped source', !!fnText);
if (!fnText) { console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(1); }

const ctx = vm.createContext({});
vm.runInContext(fnText, ctx);
const padBindProblem = vm.runInContext('padBindProblem', ctx);

// ---- the pad the game actually ships ----------------------------------------
const m = SRC.match(/pad:\s*\{\s*fire:\s*(\d+)\s*,\s*swap:\s*(\d+)\s*,\s*throw:\s*(\d+)\s*,\s*pause:\s*(\d+)\s*\}/);
ok('the shipped SET literal still names all four pad actions', !!m);
const PAD = m ? { fire: +m[1], swap: +m[2], throw: +m[3], pause: +m[4] } : { fire: 7, swap: 4, throw: 2, pause: 9 };
const ACTIONS = ['fire', 'swap', 'throw', 'pause'];
const RESERVED = [0, 1, 14, 15];
const NAMES = { fire: 'FIRE', swap: 'SWAP', throw: 'THROW', pause: 'PAUSE' };
const copy = (p) => JSON.parse(JSON.stringify(p));

// 1. the four menu buttons are never free
{
  const bad = [];
  for (const a of ACTIONS) {
    for (const b of RESERVED) {
      const why = padBindProblem(a, b, copy(PAD));
      if (!why) bad.push(a + '->' + b);
      else if (!/PICK ANOTHER/.test(why)) bad.push(a + '->' + b + ' no advice');
    }
  }
  ok('A, B and the d-pad are refused for all four actions', bad.length === 0, bad.slice(0, 3).join(', '));
}

// 2. a button another action holds is refused, and the reason names that action
{
  const bad = [];
  for (const a of ACTIONS) {
    for (const other of ACTIONS) {
      if (other === a) continue;
      const why = padBindProblem(a, PAD[other], copy(PAD));
      if (!why) bad.push(a + '->' + PAD[other]);
      else if (why.indexOf(NAMES[other]) < 0) bad.push(a + '->' + PAD[other] + ' says "' + why + '"');
    }
  }
  ok('a button another action holds is refused, by that action\'s name', bad.length === 0, bad.slice(0, 3).join(', '));
}

// 3. a free button is accepted for every action
{
  const bad = [];
  const taken = new Set([...RESERVED, ...ACTIONS.map((a) => PAD[a])]);
  for (const a of ACTIONS) {
    for (const b of [3, 6, 8, 10, 11, 12, 13]) {
      if (taken.has(b)) continue;
      if (padBindProblem(a, b, copy(PAD)) !== null) bad.push(a + '->' + b);
    }
  }
  ok('every free button is accepted, for every action', bad.length === 0, bad.slice(0, 3).join(', '));
}

// 4. rebinding an action to its own button is not a clash
ok('an action may be rebound to the button it already has',
  ACTIONS.every((a) => padBindProblem(a, PAD[a], copy(PAD)) === null));

// 5. a refusal never mutates the pad it was asked about
{
  const before = copy(PAD);
  for (const a of ACTIONS) for (const b of RESERVED) padBindProblem(a, b, PAD);
  ok('a refusal does not touch the pad it was given', JSON.stringify(PAD) === JSON.stringify(before));
}

// 6. the OLD path really did put two jobs on one button
{
  const oldPad = copy(PAD);
  oldPad.fire = 9; // what the capture branch used to do with the Start button
  const holders = ACTIONS.filter((a) => oldPad[a] === 9);
  ok('the old path really did put two jobs on button 9', holders.length === 2, holders.join('+'));
  ok('the gate refuses the same bind', padBindProblem('fire', 9, copy(PAD)) !== null);
}

// 7. the shipped capture branch asks the gate, and stays open on a refusal
{
  const branch = SRC.slice(SRC.indexOf('if (padCapture) { // waiting for a button to bind'));
  const body = branch.slice(0, branch.indexOf('for (var b2'));
  ok('the capture branch asks padBindProblem()', /padBindProblem\(padCapture,\s*b,\s*SET\.pad\)/.test(body));
  const refused = body.indexOf('if (why)');
  const bound = body.indexOf('SET.pad[padCapture] = b;');
  ok('a refused button is tested BEFORE the bind', refused >= 0 && bound > refused);
  ok('a refusal leaves the capture open (padCapture is not cleared on that path)',
    refused >= 0 && body.slice(refused, bound).indexOf('padCapture = null') < 0);
}

// 8. the pad the gate is given is the pad the game ships, and it has no clash
{
  const vals = ACTIONS.map((a) => PAD[a]);
  const uniq = new Set(vals);
  ok('the shipped pad has no two actions on one button', uniq.size === 4, vals.join(','));
  ok('no shipped default is a reserved menu button', vals.every((v) => RESERVED.indexOf(v) < 0), vals.join(','));
  ok('the shipped pad passes its own gate', ACTIONS.every((a) => padBindProblem(a, PAD[a], copy(PAD)) === null));
}

// 9. the doc claims no button the game never reads, and prints the shipped numbers
{
  const at = DOC.indexOf('## Gamepad');
  const table = at < 0 ? '' : DOC.slice(at, DOC.indexOf('\n## ', at + 5) < 0 ? DOC.length : DOC.indexOf('\n## ', at + 5));
  ok('docs/CONTROLS.md still has a Gamepad section', table.length > 0);

  // every `7`-style button number the table claims
  const claimed = [...table.matchAll(/`(\d+)`/g)].map((x) => +x[1]);
  const readable = new Set([...RESERVED, ...ACTIONS.map((a) => PAD[a])]);
  const ghosts = claimed.filter((b) => !readable.has(b));
  ok('every button the table claims is one the game reads', ghosts.length === 0, ghosts.join(','));

  // the row for each remappable action prints the shipped number
  const rows = table.split('\n').filter((l) => l.startsWith('|'));
  const numberIn = (label) => {
    const row = rows.find((r) => r.split('|')[1] && r.split('|')[1].trim().toLowerCase().indexOf(label) >= 0);
    const hit = row && row.match(/`(\d+)`/);
    return hit ? +hit[1] : null;
  };
  const drift = ACTIONS.filter((a) => {
    const label = { fire: 'fire', swap: 'cycle weapon', throw: 'throw', pause: 'pause' }[a];
    return numberIn(label) !== PAD[a];
  });
  ok('the table prints the shipped default for every remappable action', drift.length === 0, drift.join(','));
  ok('the table tells the player a refused button is refused', /refused/i.test(table));
}

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
