#!/usr/bin/env node
// The replay's cast is the cast you faced — the test for one colour table, v1.4.8.
//
//   node tools/test-ghost-cast.mjs
//
// ghostEnemiesAt() has always reported each recorded enemy's TYPE, but the replay
// drew every one of them as the same flat grey 4x4 square, so the fight it played
// back had an anonymous cast: a sniper the recorded player had to respect looked
// exactly like a grunt. The colour of a type lived in two hand-written ladders —
// one in die() for the death burst, one in the minimap — and the two had already
// drifted (a summoner burst purple and showed red; a boss burst green and showed
// red). v1.4.8 puts the colour and the marker size in ONE table, enemyColor() /
// enemyMarkerSize(), and every painter asks it: the death burst, the minimap, and
// the ghost replay.
//
// This test lifts the shipped functions OUT of src/retro-strike.html and runs them
// as shipped (not a copy):
//   1. the table covers every type the spawner can produce, and every entry is a hex
//   2. an unknown or missing type falls back instead of painting nothing
//   3. the two drifted types agree again (a boss and a summoner are the same red)
//   4. the marker size is a property of the type, not of the painter
//   5. the source has no second ladder left: the death burst and the minimap ask
//      the table, and the replay no longer paints a flat grey
//   6. the replay is handed the recorded type, so it can paint the real cast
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

// the table is an object literal, so it is lifted as a block, not a function body
function liftTable(src) {
  const at = src.indexOf('var ENEMY_COLORS = {');
  if (at < 0) return null;
  const end = src.indexOf('};', at);
  return end < 0 ? null : src.slice(at, end + 2);
}

const TYPES = ['grunt', 'runner', 'tank', 'splitter', 'kami', 'shield',
               'sniper', 'healer', 'mini', 'boss', 'summoner'];

const F = {
  table: liftTable(SRC),
  color: liftFn(SRC, 'function enemyColor('),
  size: liftFn(SRC, 'function enemyMarkerSize('),
  enemies: liftFn(SRC, 'function ghostEnemiesAt('),
  at: liftFn(SRC, 'function ghostAt(')
};
const CONSTS = SRC.match(/var GHOST_DT = [^\n]*/);

function build(parts) {
  const ctx = { isFinite, Math, String, Array, Object, console };
  vm.createContext(ctx);
  vm.runInContext((parts.consts || '') + '\n' + parts.table + '\n' + parts.color + '\n' +
    parts.size + '\n' + parts.at + '\n' + parts.enemies +
    '\nthis.G = { ENEMY_COLORS, enemyColor, enemyMarkerSize, ghostEnemiesAt, ghostAt, GHOST_LIFE };', ctx);
  return ctx.G;
}

ok('the shipped table and helpers were found',
   !!F.table && !!(F.color && F.size && F.enemies && F.at),
   Object.entries(F).map(([k, v]) => k + ':' + !!v).join(' '));

const G = build({ consts: CONSTS ? CONSTS[0] : '', ...F });
const { ENEMY_COLORS, enemyColor, enemyMarkerSize, ghostEnemiesAt } = G;

// ---- 1. one entry per type, every one a colour --------------------------
ok('the table is an object with entries', ENEMY_COLORS && typeof ENEMY_COLORS === 'object' &&
   Object.keys(ENEMY_COLORS).length >= TYPES.length, String(Object.keys(ENEMY_COLORS || {}).length));
ok('every type the spawner can produce has a colour',
   TYPES.every(t => typeof ENEMY_COLORS[t] === 'string' && ENEMY_COLORS[t].length > 0),
   TYPES.filter(t => !ENEMY_COLORS[t]).join(',') || 'all');
ok('every colour is a 6-digit hex', TYPES.every(t => /^#[0-9a-f]{6}$/i.test(ENEMY_COLORS[t])),
   TYPES.map(t => ENEMY_COLORS[t]).join(' '));
ok('enemyColor() answers the table, type by type',
   TYPES.every(t => enemyColor(t) === ENEMY_COLORS[t]));

// ---- 2. an unknown type still paints ------------------------------------
ok('an unknown type falls back to the grunt colour',
   enemyColor('not-a-type') === ENEMY_COLORS.grunt, enemyColor('not-a-type'));
ok('a missing type falls back too',
   enemyColor(undefined) === ENEMY_COLORS.grunt && enemyColor(null) === ENEMY_COLORS.grunt &&
   enemyColor('') === ENEMY_COLORS.grunt);
ok('the fallback is a colour, never undefined or a raw type name',
   /^#[0-9a-f]{6}$/i.test(enemyColor(undefined)) && enemyColor('tank') !== 'tank');

// ---- 3. the two drifted types agree again -------------------------------
ok('a boss and a summoner are the same red (the minimap grouping)',
   enemyColor('boss') === enemyColor('summoner'), enemyColor('boss') + ' / ' + enemyColor('summoner'));
ok('a summoner no longer bursts purple while showing red',
   enemyColor('summoner') !== '#a855f7', enemyColor('summoner'));
ok('a boss no longer bursts green while showing red',
   enemyColor('boss') !== '#4ade80', enemyColor('boss'));
ok('the palette the player already reads is unchanged for the rest',
   enemyColor('tank') === '#a855f7' && enemyColor('runner') === '#fb923c' &&
   enemyColor('kami') === '#ef4444' && enemyColor('shield') === '#3b82f6' &&
   enemyColor('splitter') === '#14b8a6' && enemyColor('sniper') === '#e879f9' &&
   enemyColor('healer') === '#6ee7b7' && enemyColor('grunt') === '#4ade80');

// ---- 4. the size is a property of the type ------------------------------
ok('the two big types are the big marker',
   enemyMarkerSize('boss') === 5.5 && enemyMarkerSize('summoner') === 5.5,
   enemyMarkerSize('boss') + '/' + enemyMarkerSize('summoner'));
ok('everything else is the small marker',
   ['grunt', 'runner', 'tank', 'splitter', 'kami', 'shield', 'sniper', 'healer', 'mini']
     .every(t => enemyMarkerSize(t) === 3.5));
ok('an unknown type still gets a marker size', enemyMarkerSize('nope') === 3.5);

// ---- 5. no second ladder is left in the source --------------------------
const dieLine = SRC.slice(SRC.indexOf('function die('), SRC.indexOf('function dropLoot('));
ok('the death burst asks the table', /c:\s*enemyColor\(e\.type\)/.test(dieLine));
ok('the death burst no longer carries its own ladder',
   !/e\.type === "tank" \? "#a855f7"/.test(SRC) && !/\?\s*"#[0-9a-f]{6}"/i.test(dieLine));
const mapAt = SRC.indexOf('ctx.fillStyle = enemyColor(en2.type)');
ok('the minimap asks the table', mapAt > 0);
ok('the minimap size asks the table too',
   SRC.includes('var esz = enemyMarkerSize(en2.type);'));
ok('the minimap no longer carries its own ladder',
   !/en2\.type === "tank" \? "#a855f7"/.test(SRC));

const gStart = SRC.indexOf('// the fight the ghost is walking');
const ghostDraw = SRC.slice(gStart, SRC.indexOf('// companion drone', gStart));
ok('the replay no longer paints a flat grey square', !ghostDraw.includes('#94a3b8'));
ok('the replay paints the recorded type\'s colour',
   /ctx\.fillStyle = enemyColor\(ht\)/.test(ghostDraw));
ok('the replay sizes the marker by the recorded type',
   /var hs = projC\(hp2\), hm = enemyMarkerSize\(ht\)/.test(ghostDraw));
ok('the replay is handed the recorded type, not a constant',
   /gws\[i\]\.type\)/.test(ghostDraw));

// ---- 6. the replay is handed the recorded cast --------------------------
const cast = { spawns: [
  { t: 2.0, type: 'sniper', x: 0, z: 0 },
  { t: 2.0, type: 'tank', x: 3, z: 0 },
  { t: 2.0, type: 'grunt', x: 6, z: 0 }
] };
const live = ghostEnemiesAt(cast, 2.4);
ok('all three recorded enemies are on the field', live.length === 3, String(live.length));
ok('each one comes back with the type it was recorded as',
   live.map(s => s.type).join(',') === 'sniper,tank,grunt', live.map(s => s.type).join(','));
ok('so a sniper and a grunt paint differently',
   enemyColor(live[0].type) !== enemyColor(live[2].type),
   enemyColor(live[0].type) + ' vs ' + enemyColor(live[2].type));
ok('a record with a missing type still paints something',
   (() => { const w = ghostEnemiesAt({ spawns: [{ t: 0, x: 0, z: 0 }] }, 0.4);
            return w.length === 1 && /^#[0-9a-f]{6}$/i.test(enemyColor(w[0].type)); })());

// ---- 7. five mutations, all red ----------------------------------------
function mutation(label, edit, predicate) {
  const parts = { consts: CONSTS ? CONSTS[0] : '', ...F };
  parts[edit.field] = parts[edit.field].replace(edit.find, edit.replace);
  let flipped;
  try {
    const g = build(parts);
    flipped = !predicate(g);
  } catch (e) { flipped = true; }
  ok('mutation is RED: ' + label, flipped);
}

mutation('the table is ignored — every type is the grunt colour',
  { field: 'color', find: 'return ENEMY_COLORS[type] || ENEMY_COLORS.grunt;', replace: 'return ENEMY_COLORS.grunt;' },
  g => g.enemyColor('sniper') !== g.enemyColor('grunt'));

mutation('the summoner drifts back to purple',
  { field: 'table', find: 'summoner: "#ef4444"', replace: 'summoner: "#a855f7"' },
  g => g.enemyColor('boss') === g.enemyColor('summoner'));

mutation('the marker size forgets the big types',
  { field: 'size', find: '(type === "boss" || type === "summoner") ? 5.5 : 3.5', replace: '3.5' },
  g => g.enemyMarkerSize('boss') === 5.5);

mutation('an unknown type throws instead of falling back',
  { field: 'color', find: 'return ENEMY_COLORS[type] || ENEMY_COLORS.grunt;', replace: 'return ENEMY_COLORS[type];' },
  g => /^#[0-9a-f]{6}$/i.test(g.enemyColor('not-a-type')));

mutation('the live enemy stops reporting its type',
  { field: 'enemies', find: 'out.push({ t: s.t, type: s.type,', replace: 'out.push({ t: s.t,' },
  g => g.ghostEnemiesAt({ spawns: [{ t: 0, type: 'sniper', x: 0, z: 0 }] }, 0.4)[0].type === 'sniper');

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
