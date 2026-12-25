// Profiles to start from.
import sim from '../../data/sim.json';
import { step, off } from './model.js';
// the four templates of the machine's own editor (sdcard/app.js, template()), and the three profiles that come on its SD card
export const STARTS = [
  { name: 'Simple', temperatureC: 90, stopAtWeightG: 36, atWeight: 'dump', steps: [step(3, 8, { name: 'Pre-infusion' }), step(9, 30)] },
  { name: 'Lever', temperatureC: 90, stopAtWeightG: 36, atWeight: 'dump', steps: [step(3, 8, { name: 'Pre-infusion', untilPressureBar: 3 }), step(9, 6, { name: 'Peak', transition: 'ramp' }), step(6, 25, { name: 'Decline', transition: 'ramp' })] },
  { name: 'Blooming', temperatureC: 90, stopAtWeightG: 36, atWeight: 'rampDown', steps: [step(3, 8, { name: 'Pre-infusion', untilPressureBar: 3 }), off(5, { name: 'Bloom' }), step(10, 5, { transition: 'ramp' }), step(7, 5, { transition: 'ramp' })] },
  { name: 'Turbo', temperatureC: 90, stopAtWeightG: 45, atWeight: 'dump', steps: [step(6, 30)] }, ...Object.values(sim.profiles),
];
