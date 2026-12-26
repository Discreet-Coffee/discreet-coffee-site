// "Wire it into the machine" (src/pages/wire-it-in.astro): what is said at each step, about each thing you can tap, and every lead in a table.
// From Skorch's own words and photos of 26 December 2026. What moves, and where to, is src/scripts/wire/story.js: keep the two in the same order.
import { links } from './site';
export interface Step { title: string; text: string[]; note?: string; picture: string }
export const steps: Step[] = [
  { title: 'Before you touch anything', picture: 'The machine with its top off and its sides see-through: the boiler in the middle, the pump standing behind it and the switches at the front. Next to it, on a green mat, are the board with the pump dimmer, the SSR and the LED driver, with their leads.',
    text: ['Pull the plug out of the wall and let the machine cool. Then take its top off. The sides are only see-through here, so you can look in.', 'On the mat are the three parts that get mains: the SSR for the heater, the dimmer (a triac) for the pump, which sits on the board, and the LED driver, which makes 12 V for the board. The braided wire is the temperature sensor.'],
    note: '**Nothing gets cut.** Every plug comes off one place and goes on another, so it can all go back. Take a photo before you pull anything.' },
  { title: 'The heater’s two plugs go to the SSR', picture: 'The two plugs that were on the brew thermostat, on the side of the boiler, now sit on the ends of the SSR’s two orange leads.',
    text: ['Pull the two plugs off the brew thermostat, on the side of the boiler. Push them onto the SSR’s two leads. It doesn’t matter which goes on which.', 'From now on the SSR switches the heater.'],
    note: '**Leave the steam thermostat, on top of the boiler, and the thermal fuse connected.** They are what stops the boiler if the SSR ever fails.' },
  { title: 'The sensor goes where the thermostat was', picture: 'The brew thermostat lies on the mat. In its hole, on the side of the boiler, is the K-type sensor, and its braided wire runs over the edge of the machine to the board.',
    text: ['The brew thermostat has nothing left to do. Unscrew it from the side of the boiler.', 'Screw the K-type sensor into the same hole. From now on it tells the board how hot the boiler is.'],
    note: '**Keep the thermostat.** It goes back in if you ever want the machine as it was.' },
  { title: 'Its two wires go on the thermocouple board', picture: 'The small thermocouple board, back in its socket on the Discreet board, with the red and the blue wire of the sensor under its screws.',
    text: ['The thermocouple board (MAX6675) plugs in face down, so take it out first. Put the two forks under its screws, red to + and blue to −, and plug it back in.'],
    note: '**Does the reading fall when it should rise?** Then swap the two wires.' },
  { title: 'The pump’s live goes into the dimmer', picture: 'Seen from behind: the live plug has come off the pump and sits on the end of the dimmer’s yellow L lead.',
    text: ['Pull the live plug off the pump. Push it onto the dimmer’s L lead, the yellow one here.'],
    note: '**Which one is the live?** This can go in any machine, so the live could be either one. If you’re unsure, please ask on the [Discord](' + links.discord + ') or do your own research.' },
  { title: 'The dimmer’s output goes to the pump', picture: 'The dimmer’s white OUT lead is pushed onto the pump, on the prong where the live was.',
    text: ['Push the dimmer’s OUT lead, the white one, onto the pump where the live was.', 'The pump now only gets what the dimmer lets through.'] },
  { title: 'The neutral goes straight through', picture: 'The neutral plug from the pump sits on the dimmer’s blue N lead. A second blue lead, joined to the first, goes from there back onto the pump.',
    text: ['Pull the neutral plug off the pump and push it onto the dimmer’s N lead, the blue one. A second blue lead is joined to it. That one goes back onto the pump.', 'So the pump keeps its neutral, and the dimmer gets one too.'] },
  { title: 'The board’s power comes from the on/off switch', picture: 'The switches from behind. The LED driver’s two jumper plugs are on the top two prongs of the on/off switch, and the machine’s own two plugs are on the prongs on their backs.',
    text: ['From the front, the on/off switch is the left one. Pull the two plugs off its top two prongs, and slide the LED driver’s two jumper plugs on instead. It doesn’t matter which goes where.', 'A jumper plug has a prong of its own on its back. The two plugs you took off go on those.', 'The machine works as before, and the board now starts when you switch it on.'] },
  { title: 'Two plugs into the board', picture: 'The SSR’s red and black pair is plugged into the board, and next to it the LED driver’s red and black pair.',
    text: ['The SSR’s plug goes into the heater relay connection, the LED driver’s plug into 12 V in. Red is +, black is −.'],
    note: '**+ and − have to be the right way round,** even though this side is low voltage.' },
  { title: 'Switch it on', picture: 'Everything connected: orange leads from the SSR, yellow, white and blue leads from the dimmer and white leads from the LED driver run over the edge into the machine.',
    text: ['That’s all of it. Try the switches here, and see where the power goes.'] },
];
/** the switches at the end */
export const switches = [
  { key: 'on', label: 'On/off switch', off: 'Everything is off.', text: 'On/off switch: the LED driver makes 12 V, and the board starts.' },
  { key: 'heat', label: 'Heater', text: 'Heater: the sensor tells the board how hot the boiler is, the board tells the SSR over the red and black pair, and the SSR switches the heater. The steam thermostat and the thermal fuse still guard it.' },
  { key: 'brew', label: 'Brew switch', text: 'Brew switch: the dimmer gets its mains, and that’s how the board knows you’ve started a shot. It then gives the pump as much as it needs.' },
];
/** what is said when somebody taps something. The keys are scene.js's */
export const things: Record<string, string> = {
  boiler: '**The boiler.** The heater is inside it.',
  thermostat: '**The brew thermostat.** It kept the boiler at brewing temperature. The sensor, the board and the SSR do that now.',
  temp: '**The temperature sensor,** a K-type thermocouple. It screws in where the brew thermostat was.',
  max: '**The thermocouple board** (MAX6675). It reads the sensor for the ESP32.',
  pump: '**The pump.** Its two prongs are on its back.',
  pipes: '**The 3-way valve and the hoses.** Nothing changes here, unless you fit the [pressure release relay](/wiring#relay).',
  switches: '**The switches, from behind.** From the front they are on/off, brew and steam.',
  loom: '**The machine’s own wires.** The ones you don’t touch.',
  below: '**The machine.** A Gaggia Classic, simplified.',
  board: '**The Discreet board,** with the pump dimmer at the end nearest the machine. [See every part of it](/wiring).',
  ssr: '**The SSR.** A switch with nothing in it that moves: a small signal on its red and black side switches the mains on the other.',
  driver: '**The LED driver.** It turns mains into 12 V for the board.',
  heat: '**The heater’s wires:** the machine’s two plugs and the SSR’s two leads.',
  live: '**The pump’s live,** and the lead that takes it into the dimmer.',
  out: '**The dimmer’s output,** to the pump.',
  neutral: '**The neutral:** into the dimmer, and straight on to the pump.',
  power: '**The LED driver’s mains side:** two jumper plugs, with the machine’s own plugs on their backs.',
  signal: '**From the board to the SSR.** Low voltage.',
  supply: '**12 V,** from the LED driver to the board.',
};
/** every lead: what is on its end, and where that goes */
export const leads = [
  ['Temperature sensor (K-type)', 'A thread', 'The boiler, where the brew thermostat was'],
  ['Temperature sensor, red and blue', 'A fork on each', 'The two screws of the thermocouple board: red to +, blue to −'],
  ['SSR, mains side, two leads', 'A prong on each', 'The two plugs that were on the brew thermostat'],
  ['Dimmer, L', 'A prong', 'The live plug that was on the pump'],
  ['Dimmer, OUT', 'A push-on spade', 'The pump, where the live was'],
  ['Dimmer, N', 'A prong, and joined to it a short lead with a push-on spade', 'The prong: the neutral plug that was on the pump. The spade: the pump, where the neutral was'],
  ['LED driver, mains side, two leads', 'A jumper plug on each (a piggyback spade)', 'The top two prongs of the on/off switch. The plugs that were there go on their backs'],
  ['SSR, − and +', 'A green 2-pin plug', 'The heater relay connection on the board'],
  ['LED driver, − and +', 'A green 2-pin plug', '12 V in on the board'],
];
