// One build of Discreet: which pieces somebody picked, how that is written in an address ("pressure,scale,release"), what it needs, and the
// pretend machine that has just those. The rules are the firmware's: stopping at a weight and letting the pressure go both need the pump control, and
// predicted weight needs the pressure release as well (settings.cpp).
import type { Need } from '../data/board';
export type How = 'cell' | 'ble' | 'predict';
export interface Build { pump: boolean; weight: boolean; how: How; relay: boolean; screen: boolean; board: 'v2' | 'v1'; other: boolean }
export const START: Build = { pump: false, weight: false, how: 'cell', relay: false, screen: false, board: 'v2', other: false };
const WORD: Record<How, string> = { cell: 'scale', ble: 'bluetooth', predict: 'predicted' };

export const write = (b: Build) => [b.pump && 'pressure', b.weight && WORD[b.how], b.relay && 'release', b.screen && 'touchscreen', b.board === 'v1' && 'board1', b.other && 'other-machine'].filter(Boolean).join(',') || 'temperature';
export function read(s: string | null | undefined): Build | null {
  const w = decodeURIComponent(s || '').toLowerCase().split(/[,+ ]+/).filter(Boolean), known = ['temperature', 'pressure', 'scale', 'bluetooth', 'predicted', 'release', 'touchscreen', 'board1', 'other-machine']; if (!w.some((x) => known.includes(x))) return null;
  const has = (x: string) => w.includes(x), how = (Object.keys(WORD) as How[]).find((h) => has(WORD[h])); return tidy({ pump: has('pressure'), weight: !!how, how: how ?? 'cell', relay: has('release'), screen: has('touchscreen'), board: has('board1') ? 'v1' : 'v2', other: has('other-machine') }).build;
}
/** Makes a build that can work, and says what it changed. last: the thing that was just picked or dropped */
export function tidy(b: Build, last?: 'pump' | 'weight' | 'how' | 'relay'): { build: Build; note: string } {
  const c = { ...b }; let note = '';
  if (last === 'pump' && !c.pump && (c.weight || c.relay)) { note = 'Without the pressure control Discreet leaves the pump alone, so it can’t stop a shot or let the pressure go. Those are off too.'; c.weight = c.relay = false; }
  if (last === 'relay' && !c.relay && c.weight && c.how === 'predict') { c.how = 'cell'; note = 'Working the weight out from the pump needs the pressure release, so it’s back to a scale built in.'; }
  if ((c.weight || c.relay) && !c.pump) { c.pump = true; note = `${last === 'relay' ? 'Letting the pressure go' : 'Stopping at a weight'} needs the pressure control, so that’s on too.`; }
  if (c.weight && c.how === 'predict' && !c.relay) { c.relay = true; note = 'With no scale it needs the pressure release, so that’s on too.'; }
  return { build: c, note };
}
export const needs = (b: Build): Need[] => (['base', b.pump && 'pump', b.weight && b.how === 'cell' && 'cell', b.relay && 'relay', b.screen && 'screen'] as (Need | false)[]).filter((x): x is Need => !!x);
/** in a sentence: "steady temperature, pressure control and a scale built in" */
export function say(b: Build) { const l = ['steady temperature', b.pump && 'pressure control', b.weight && { cell: 'a scale built in', ble: 'a Bluetooth scale', predict: 'predicted weight' }[b.how], b.relay && 'pressure release', b.screen && 'the touchscreen'].filter(Boolean) as string[]; return l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0]; }
/** the pretend machine with just these pieces (src/scripts/sim/machine.js). predictTrimG: what predicted weight has learnt about the pretend pump and coffee */
export const machineFor = (b: Build) => ({ settings: { pidOnly: !b.pump, valveRelay: b.relay, ...(b.weight && b.how === 'predict' ? { predictOn: true, predictLearned: true, predictTrimG: 7, weightOffsetG: 1 } : {}) }, world: `scale=${b.weight && b.how !== 'predict' ? 1 : 0}` });
