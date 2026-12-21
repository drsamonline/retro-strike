#!/usr/bin/env node
// A controller that goes away mid-run — the test for what the game does when the
// pad the player is holding disconnects.
//
//   node tools/test-padloss.mjs
//
// pollPad() used to find no pad, return, and let the run go on with no input at
// all. The window's blur handler already auto-pauses and says so; a pad pulled out
// of its socket said nothing, and the player watched a run die with a controller
// that had stopped answering.
//
// padLoss(st, used, pads) is the gate, lifted OUT of src/retro-strike.html and run
// here as the shipped function:
//   1. a pad that was being played with and is gone, during a run, is a loss
//   2. a pad still connected is not a loss, and neither is a second pad going away
//   3. a player who never touched a pad is never interrupted
//   4. nothing outside a run is a loss (title, menus, the over screen)
//   5. a browser that hands back no list is not evidence of a loss
//   6. the shipped pollPad() asks the gate on the no-pad path and pauses with a
//      reason the player can read
//   7. pauseOpen() prints that reason instead of the generic AUTO-PAUSED
//   8. padUsed is only set by a pad that actually did something in this run, and is
//      cleared outside a run, so one run's pad cannot pause the next
//   9. docs/CONTROLS.md tells the player what happens on a disconnect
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

// ---- lift the shipped functions ---------------------------------------------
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

const lossText = liftFn(SRC, 'function padLoss(');
ok('padLoss() is in the shipped source', !!lossText);
if (!lossText) { console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(1); }

const ctx = vm.createContext({});
vm.runInContext(lossText, ctx);
const padLoss = vm.runInContext('padLoss', ctx);

const PAD = { connected: true, index: 0 };
const GONE = { connected: false, index: 0 };
const OTHER = { connected: true, index: 1 };

// 1. the pad that was being played with left, during a run
ok('a pad that was being played with and is gone is a loss', padLoss('play', true, []) === true);
ok('the same, when the browser still lists it as disconnected', padLoss('play', true, [GONE]) === true);
ok('a hole in the list is not a connected pad', padLoss('play', true, [null, GONE]) === true);

// 2. a pad still there is not a loss, and a second pad leaving is not one either
ok('a pad still connected is not a loss', padLoss('play', true, [PAD]) === false);
ok('one pad leaving while another stays is not a loss', padLoss('play', true, [GONE, OTHER]) === false);

// 3. a mouse-and-keyboard player is never interrupted
ok('a player who never touched a pad is never paused by one', padLoss('play', false, []) === false);
ok('the flag is what decides it, not the empty list', padLoss('play', false, [GONE]) === false);

// 4. nothing outside a run
{
  const bad = ['title', 'menu', 'over', 'photo', ''].filter((st) => padLoss(st, true, []) !== false);
  ok('no state outside a run can be a loss', bad.length === 0, bad.join(','));
}

// 5. no list is not evidence
ok('a browser that hands back no list is not evidence of a loss', padLoss('play', true, null) === false);
ok('undefined is treated the same way', padLoss('play', true, undefined) === false);

// 6. the shipped no-pad path asks the gate and names the reason
{
  const branch = SRC.slice(SRC.indexOf('if (!gp) {'), SRC.indexOf('var ax = gp.axes'));
  ok('the no-pad path exists and is the first thing after the scan', branch.length > 0);
  ok('the no-pad path asks padLoss()', /padLoss\(state,\s*padUsed,\s*pads\)/.test(branch));
  ok('a loss pauses with a reason the player can read', /pauseOpen\(true,\s*"CONTROLLER DISCONNECTED"\)/.test(branch));
  ok('the pause happens BEFORE the early return', branch.indexOf('pauseOpen(true') < branch.indexOf('return;'));
  ok('the flag is cleared, so a resumed run is not paused again by the same loss', /padUsed = false/.test(branch));
  // the old path was `if (!gp) return;` — a bare return with nothing said
  ok('the bare `if (!gp) return;` is gone', SRC.indexOf('if (!gp) return;') < 0);
}

// 7. pauseOpen() prints the reason it was given, and still defaults
{
  const fn = liftFn(SRC, 'function pauseOpen(');
  ok('pauseOpen() is in the shipped source', !!fn);
  const c2 = vm.createContext({});
  vm.runInContext('var state="play", paused=false, menuOpened=null, said=[], beeped=0;' +
    'function openMenu(m){ menuOpened=m; state="menu"; }' +
    'function toast(t){ said.push(t); }' +
    'function beep(){ beeped++; }', c2);
  vm.runInContext(fn, c2);
  const run = (st, ...args) => {
    vm.runInContext('state=' + JSON.stringify(st) + '; paused=false; menuOpened=null; said=[]; beeped=0;', c2);
    vm.runInContext('pauseOpen(' + args.map((a) => JSON.stringify(a)).join(',') + ')', c2);
    return JSON.parse(vm.runInContext('JSON.stringify({paused, menuOpened, said, beeped})', c2));
  };
  const named = run('play', true, 'CONTROLLER DISCONNECTED');
  ok('a named auto-pause prints its own reason', named.said[0] === 'CONTROLLER DISCONNECTED', JSON.stringify(named.said));
  ok('a named auto-pause still pauses and opens the pause menu', named.paused === true && named.menuOpened === 'pause');
  const plain = run('play', true);
  ok('an auto-pause with no reason still says AUTO-PAUSED', plain.said[0] === 'AUTO-PAUSED', JSON.stringify(plain.said));
  const manual = run('play', false, 'CONTROLLER DISCONNECTED');
  ok('a manual pause never toasts at all', manual.said.length === 0 && manual.paused === true);
  const idle = run('menu', true, 'CONTROLLER DISCONNECTED');
  ok('pauseOpen() still refuses to pause outside a run', idle.paused === false && idle.menuOpened === null);
}

// 8. padUsed belongs to the run it was set in
{
  const at = SRC.indexOf('function pollPad()');
  const body = SRC.slice(at, SRC.indexOf('// ================= main loop', at));
  ok('padUsed is cleared whenever there is no run', /if \(state !== "play"\) padUsed = false;/.test(body));
  const playBlock = body.slice(body.indexOf('if (state === "play") {'), body.indexOf('} else if (state === "title"'));
  ok('the play block sets padUsed', /padUsed = true/.test(playBlock));
  // every action that sets it is an input the player made, never the bare presence
  const setters = playBlock.split('\n').filter((l) => l.indexOf('padUsed = true') >= 0);
  ok('nothing sets padUsed on the mere presence of a pad',
    setters.every((l) => /padFire|padMx|padMy|ax\[2\]|edge\(/.test(l)), setters.length + ' sites');
  ok('the declaration ships with the gate', /var padUsed = false;/.test(SRC));
}

// 9. the doc keeps up with the game
{
  const at = DOC.indexOf('## Gamepad');
  const table = at < 0 ? '' : DOC.slice(at, DOC.indexOf('\n## ', at + 5) < 0 ? DOC.length : DOC.indexOf('\n## ', at + 5));
  ok('docs/CONTROLS.md tells the player a disconnect auto-pauses', /disconnect/i.test(table) && /paus/i.test(table));
}

// 10. the shipped pollPad() end to end, with a fake pad and a fake navigator
{
  const fn = liftFn(SRC, 'function pollPad(');
  ok('pollPad() is in the shipped source', !!fn);
  const c3 = vm.createContext({});
  vm.runInContext(lossText, c3);
  vm.runInContext('var padMx=0, padMy=0, padFire=false, padPrevBtn=[], padCapture=null;' +
    'var state="play", said=[], paused=false;' +
    'var SET={pad:{fire:7,swap:4,throw:2,pause:9},sens:1};' +
    'var player={yaw:0};' +
    'function cycleWeapon(){} function throwCurrent(){} function menuItems(){return [];}' +
    'function menuActivate(){} function goBack(){} function quitToTitle(){}' +
    'function beep(){} function toast(t){said.push(t);}' +
    'function openMenu(m){ state="menu"; paused=true; }' +
    'var PADS=[]; var window={navigator:{getGamepads:function(){return PADS;}}};', c3);
  vm.runInContext(fn, c3);
  vm.runInContext(liftFn(SRC, 'function pauseOpen('), c3);
  const drive = (st, used, pads, press) => {
    vm.runInContext('state=' + JSON.stringify(st) + '; padUsed=' + used + '; said=[]; paused=false;' +
      'padPrevBtn=[]; padCapture=null; PADS=' + JSON.stringify(pads) + ';', c3);
    if (press) {
      vm.runInContext('PADS=[{connected:true,axes:[0,0,0,0],buttons:[{pressed:false},{pressed:false},{pressed:false},{pressed:false},{pressed:false},{pressed:false},{pressed:false},{pressed:true}]}];', c3);
      vm.runInContext('pollPad();', c3);
      vm.runInContext('PADS=' + JSON.stringify(pads) + '; padPrevBtn=[];', c3);
    }
    vm.runInContext('pollPad();', c3);
    return JSON.parse(vm.runInContext('JSON.stringify({state:state,paused:paused,said:said,padUsed:padUsed,fire:padFire})', c3));
  };
  const lost = drive('play', true, [], false);
  ok('a pad player whose pad leaves is paused, and told why',
    lost.state === 'menu' && lost.paused === true && lost.said.indexOf('CONTROLLER DISCONNECTED') >= 0, JSON.stringify(lost.said));
  ok('the flag is cleared after the pause, so the resume is not paused again', lost.padUsed === false);

  const mouse = drive('play', false, [], false);
  ok('a mouse-and-keyboard player is NOT paused by an absent pad', mouse.paused === false && mouse.state === 'play' && mouse.said.length === 0);

  const still = drive('play', true, [{connected:true}], false);
  ok('a pad that is still connected is not paused', still.paused === false && still.state === 'play');

  const menu = drive('menu', true, [], false);
  ok('a pad leaving while the pause menu is open changes nothing', menu.state === 'menu' && menu.said.length === 0);

  const played = drive('play', false, [], true);
  ok('a pad that was actually used is the pad the run belongs to', played.paused === true && played.said.indexOf('CONTROLLER DISCONNECTED') >= 0, JSON.stringify(played.said));

  const idle = drive('play', false, [{connected:true,axes:[0,0,0,0],buttons:[]}], false);
  ok('an untouched pad does not make the run a pad run', idle.padUsed === false);
}

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
