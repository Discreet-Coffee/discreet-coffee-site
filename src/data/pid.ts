// The PID only build (src/pages/pid-only.astro): the same steps as the full one, without the pump dimmer, the pressure sensor, the relay, the scale and the touchscreen.
// Asked for by Skorch, 1 January 2027. Only what is different is written here: the rest comes from wire.ts and cables.ts. Which steps, and what isn't in the drawing: BUILDS in
// src/scripts/wire/story.js and src/scripts/cables/scene.js. Keep them in the same order.
import { steps as allWire, switches as allSwitches, things as allThings, type Step } from './wire';
import { steps as allCables, cables as allLeads, tools as allTools } from './cables';
const from = (list: Step[], title: string, other: Partial<Step> = {}): Step => { const s = list.find((x) => x.title === title); if (!s) throw new Error(`pid.ts: no step "${title}"`); return { ...s, ...other }; };

/** soldering the board. on: what is on it by then (the keys of board.ts) */
export const boardSteps: (Step & { on: string[]; file: string })[] = [
  { file: 'sockets', chapter: 'Sockets', title: 'Solder the sockets', on: [], picture: 'The Discreet board with only its black sockets on it.',
    text: ['The modules plug into female headers. Solder one in for each side of the ESP32, and for the SD card reader, the thermocouple board and the converter.', 'The board has a place for the pump dimmer too, marked Traic. Leave that one empty.'],
    note: '**Solder one pin first,** then check that the socket stands straight. With one pin you can still move it.' },
  { file: 'small', chapter: 'Small parts', title: 'Solder the four small parts', on: ['resistor', 'transistor', 'capacitor', 'buzzer'], picture: 'The board with the resistor, the transistor, the capacitor and the buzzer soldered on.',
    text: ['**1 kΩ resistor:** either way round.', '**Transistor (PN2222):** its flat side as drawn on the board. It switches the SSR.', '**10 µF capacitor:** it goes between EN and GND. Some only go one way round. If yours is marked + and −, the − leg goes to GND.', '**Buzzer:** the + on its top goes to GPIO 4.'],
    note: '**You need all four,** even for PID only. Without the transistor and its resistor the heater never comes on.' },
  { file: 'connectors', chapter: 'Connectors', title: 'Two green connectors', on: ['resistor', 'transistor', 'capacitor', 'buzzer', 'ssr', 'in12'], picture: 'The board with two green connectors on its left edge, for the SSR and for 12 V in.',
    text: ['Solder a 2-pin one at **SSR** (the heater relay) and another at **12 V in**, with their openings to the edge of the board.', 'The load cell, the pressure sensor and the relay have places of their own. Leave them empty.'],
    note: '**Want to add the pressure control later?** Solder those on now as well. They do no harm empty.' },
  { file: 'modules', chapter: 'Modules', title: 'Plug the modules in', on: ['resistor', 'transistor', 'capacitor', 'buzzer', 'ssr', 'in12', 'esp', 'sd', 'max', 'buck'], picture: 'The finished board for PID only: the ESP32, the SD card reader, the thermocouple board and the converter are plugged in, and the place for the pump dimmer is empty.',
    text: ['**ESP32:** match the pin names on it with the ones on the board.', '**SD card reader and thermocouple board:** face down.', '**Converter, 12 V to 5 V:** its 12 V side towards the thermocouple board.'],
    note: '**Don’t power it yet,** not even over USB. Go through the [checks before power](/bench-test#before-power) first.' },
];

const wireIt: Step[] = [
  from(allWire, 'Before you touch anything', { picture: 'The machine with its top off and its sides see-through. Next to it, on a green mat, is what goes with it for PID only: the board, the SSR, the LED driver and the temperature sensor.',
    text: ['Pull the plug out of the wall, let the machine cool, and take its top off. The sides are only see-through here.', 'On the mat is all you add: the board, the SSR (for the heater), the LED driver and the temperature sensor. The SSR and the LED driver get mains.'],
    note: '**No wire gets cut, and no hose either.** Every plug comes off one place and goes on another. The pump and the 3-way valve stay as they are. Take a photo before you pull anything.' }),
  from(allWire, 'The heater’s two plugs go to the SSR'), from(allWire, 'The sensor goes where the thermostat was'), from(allWire, 'Its two wires go on the thermocouple board'), from(allWire, 'The board’s power comes from the on/off switch'),
  from(allWire, 'The plugs go into the board', { title: 'Two plugs go into the board', picture: 'Two green plugs in the front edge of the board: the SSR’s and the LED driver’s.', text: ['Red is +, black is −.', '**1** SSR: into the heater relay connection<br>**2** LED driver: into 12 V in'] }),
  from(allWire, 'Switch it on', { picture: 'Everything connected: the leads of the SSR, the LED driver and the temperature sensor run over the edge into the machine.' }),
];
export const wire = {
  steps: wireIt,
  switches: [{ ...allSwitches[0], text: 'On/off switch: the LED driver makes 12 V, and the board starts.' }, allSwitches[1], { ...allSwitches[2], text: 'Brew switch: it works the pump and the 3-way valve, just as it did before. Discreet isn’t in those wires.' }],
  things: { ...allThings, board: '**The Discreet board,** without the pump dimmer. [See every part of it](/wiring).', pump: '**The pump.** Nothing changes here.', hose: '**The hose from the pump to the boiler.** It stays whole.', valve: '**The 3-way valve.** Nothing changes here.', live: '**The pump’s own wire.** It stays where it is.', neutral: '**The pump’s own wire.** It stays where it is.' } as Record<string, string>,
};

export const cableSteps: Step[] = [
  from(allCables, 'What goes on the bench', { picture: 'A green cutting mat with coils of wire, a pair of crimping pliers with red handles, a soldering iron, a screwdriver and heat-shrink. Behind them lie the connectors.', text: ['There are only three to make: two for the SSR’s mains side, and the thin pair from the SSR to the board. The LED driver also needs new ends on its own two wires.', 'Do it at a table, with nothing plugged in.'] }),
  ...['Cut two wires and strip the ends', 'Crimp a fork on one end', 'Crimp a prong on the other', 'Make the second, then screw both on', 'The thin pair on its other side', 'Two jumper plugs on the LED driver'].map((t) => from(allCables, t)),
  from(allCables, 'That’s the lot', { picture: 'All the cables on the mat: the SSR with its two orange cables on one side and the thin red and black pair with its green plug on the other, and the LED driver with its two jumper plugs.', note: 'Next, wire it into the machine.' }),
];
export const leads = allLeads.slice(0, 3);
export const tools = allTools.map(([a, b]) => [a, { 'Soldering iron and solder': 'For the board.', Screwdrivers: 'A cross-head for the SSR, and a small flat one for the green plugs.' }[a] ?? b]);
