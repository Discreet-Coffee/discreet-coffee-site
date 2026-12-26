// What is on the Discreet board, version 2: each part, what it does and where its wires go. The pins are pins.h in Discreet_v2.0 and the board's own
// drawing (keep them in step with wiring.astro and hardware.astro). The live 3D board (src/scripts/board) draws the wires from here.
export type Need = 'base' | 'pump' | 'cell' | 'relay' | 'screen';
export interface Pin { pin: string; to: string; color?: string; from?: string; end?: string }        // from, end: where the live board draws the wire (board.js)
export interface OnBoard { key: string; name: string; label: string; need: Need; part?: string; side?: 'left'; what: string; how: string; pins: Pin[]; also?: { from: string; to: string; color: string }[] }

const C = { a: '#1a78c2', b: '#2f9e44', c: '#e07b16', d: '#8a3fb0', plus: '#d13b22', minus: '#39424b' };
const five = (from: string): Pin => ({ pin: 'VCC', to: '5 V', color: C.plus, from, end: 'buck:3' }), ground = (from: string): Pin => ({ pin: 'GND', to: 'GND', color: C.minus, from, end: 'buck:2' });

export const onBoard: OnBoard[] = [
  { key: 'esp', name: 'ESP32', label: 'ESP32', need: 'base', part: 'ESP32 DevKit (ESP-WROOM-32)', what: 'The computer. It runs the heater, the pump, the scale and the web page.', how: 'It plugs into the two long sockets. Buy the version with EN and VIN at one end and D23 and 3V3 at the other, or the pins won’t match.',
    pins: [{ pin: 'VIN', to: '5 V, from the converter', color: C.plus, from: 'VIN', end: 'buck:3' }, { pin: 'GND', to: 'GND', color: C.minus, from: 'GND', end: 'buck:2' }] },
  { key: 'sd', name: 'SD card reader', label: 'SD card reader', need: 'base', part: 'SD card module', what: 'Holds the card with the web pages, your settings and your profiles.', how: 'It plugs in face down.',
    pins: [{ pin: 'CS', to: 'GPIO 32', color: C.a, from: 'sd:0', end: 'D32' }, { pin: 'SCK', to: 'GPIO 33', color: C.b, from: 'sd:1', end: 'D33' }, { pin: 'MOSI', to: 'GPIO 25', color: C.c, from: 'sd:2', end: 'D25' }, { pin: 'MISO', to: 'GPIO 26', color: C.d, from: 'sd:3', end: 'D26' }, five('sd:4'), ground('sd:5')] },
  { key: 'max', name: 'Thermocouple board', label: 'Thermocouple board', need: 'base', part: 'MAX6675 module and K-type thermocouple', what: 'Reads the temperature sensor on the boiler.', how: 'It plugs in face down. The sensor’s two wires go in its screws. If the reading drops when it should rise, swap them.',
    pins: [ground('max:0'), five('max:1'), { pin: 'SCK', to: 'GPIO 23', color: C.a, from: 'max:2', end: 'D23' }, { pin: 'CS', to: 'GPIO 22', color: C.b, from: 'max:3', end: 'D22' }, { pin: 'SO', to: 'GPIO 21', color: C.c, from: 'max:4', end: 'D21' }] },
  { key: 'buck', name: '12 V to 5 V converter', label: '12 V to 5 V', need: 'base', part: 'SY8205 buck converter', what: 'Makes the 5 V that the ESP32 and every module run on.', how: 'It plugs in, 12 V side towards the thermocouple board.',
    pins: [{ pin: 'IN −', to: 'GND, from 12 V in', color: C.minus, from: 'in12:0', end: 'buck:0' }, { pin: 'IN +', to: '12 V, from 12 V in', color: C.c, from: 'in12:1', end: 'buck:1' }, { pin: 'OUT −', to: 'GND', color: C.minus, from: 'buck:2', end: 'GND' }, { pin: 'OUT +', to: '5 V, to VIN and every module', color: C.plus, from: 'buck:3', end: 'VIN' }] },
  { key: 'dimmer', name: 'Pump dimmer', label: 'Pump dimmer', need: 'pump', part: 'AC dimmer module, 1 channel', what: 'Sets how hard the pump works, and tells the ESP32 when the brew switch is on.', how: 'It plugs in face down. Its mains side goes to the pump’s live and neutral.',
    pins: [ground('dimmer:0'), five('dimmer:1'), { pin: 'Z-C', to: 'GPIO 19', color: C.a, from: 'dimmer:2', end: 'D19' }, { pin: 'PWM', to: 'GPIO 18', color: C.b, from: 'dimmer:3', end: 'D18' }] },
  { key: 'buzzer', name: 'Buzzer', label: 'Buzzer', need: 'base', part: '3 V active buzzer', what: 'The beeps: 2 long, something is wrong. 2 short, look at the screen. 1 short, just so you know.', how: 'It’s soldered on. The + on its top goes to GPIO 4.',
    pins: [{ pin: '+', to: 'GPIO 4', color: C.a, from: 'buzzer:9', end: 'D4' }, { pin: '−', to: 'GND', color: C.minus }] },
  { key: 'transistor', name: 'Transistor', label: 'Transistor', need: 'base', part: 'Transistor', what: 'A PN2222. It switches the heater’s relay on when the ESP32 says so.', how: 'It’s soldered on, its flat side as drawn on the board.',
    pins: [{ pin: 'Collector', to: 'Heater relay, −', color: C.a, from: 'transistor:0', end: 'ssr:0' }, { pin: 'Base', to: 'GPIO 13, through the 1 kΩ resistor', color: C.b, from: 'transistor:1', end: 'resistor:1' }, { pin: 'Emitter', to: 'GND', color: C.minus, from: 'transistor:2', end: 'buck:2' }], also: [{ from: 'resistor:0', to: 'D13', color: C.b }] },
  { key: 'resistor', name: '1 kΩ resistor', label: 'Resistor', need: 'base', part: '1 kΩ resistor', what: 'Sits between the ESP32 and the transistor.', how: 'It’s soldered on. It doesn’t matter which way round.',
    pins: [{ pin: 'One end', to: 'GPIO 13', color: C.b, from: 'resistor:0', end: 'D13' }, { pin: 'The other', to: 'the transistor’s base', color: C.b, from: 'resistor:1', end: 'transistor:1' }] },
  { key: 'capacitor', name: '10 µF capacitor', label: 'Capacitor', need: 'base', part: '10 µF capacitor', what: 'Sits on the ESP32’s reset pin.', how: 'It’s soldered on.',
    pins: [{ pin: 'One leg', to: 'EN', color: C.a, from: 'capacitor:0', end: 'EN' }, { pin: 'The other', to: 'GND', color: C.minus, from: 'capacitor:1', end: 'buck:2' }] },
  { key: 'cell', name: 'Load cell connection', label: 'Load cell', side: 'left', need: 'cell', part: '1 kg load cell and HX711 board', what: 'Goes to the HX711 board of the scale under your cup.', how: 'The load cell’s own four wires go to the HX711 board, not here. A version 1 board doesn’t have this connection.',
    pins: [ground('cell:0'), { pin: 'DT', to: 'GPIO 16', color: C.a, from: 'cell:1', end: 'RX2' }, { pin: 'SCK', to: 'GPIO 17', color: C.b, from: 'cell:2', end: 'TX2' }, five('cell:3')] },
  { key: 'sensor', name: 'Pressure sensor connection', label: 'Pressure sensor', side: 'left', need: 'pump', part: 'Pressure sensor (transmitter)', what: 'Goes to the pressure sensor on its hose.', how: 'The sensor’s output must be 0 to 3.3 V. A higher one can damage the ESP32.',
    pins: [{ ...ground('sensor:0'), pin: '−' }, { ...five('sensor:1'), pin: '+' }, { pin: 'SIG', to: 'GPIO 34', color: C.a, from: 'sensor:2', end: 'D34' }] },
  { key: 'relay', name: 'Pressure release relay connection', label: 'Pressure release', side: 'left', need: 'relay', part: '5 V relay module', what: 'Goes to the relay that lets the pressure go at the end of a shot.', how: 'On its mains side the relay sits in the 3-way solenoid’s power wire, on COM and NC. A version 1 board doesn’t have this connection.',
    pins: [ground('relay:0'), five('relay:1'), { pin: 'SIG', to: 'GPIO 27', color: C.a, from: 'relay:2', end: 'D27' }] },
  { key: 'ssr', name: 'Heater relay connection', label: 'Heater relay', side: 'left', need: 'base', part: 'Solid state relay', what: 'Goes to the solid state relay (SSR) that switches the heater.', how: 'On its mains side the relay takes the two wires of the old thermostat. Keep the steam thermostat and the thermal fuse in the heater’s circuit.',
    pins: [{ pin: '−', to: 'the transistor', color: C.a, from: 'ssr:0', end: 'transistor:0' }, { ...five('ssr:1'), pin: '+' }], also: [{ from: 'transistor:1', to: 'resistor:1', color: C.b }, { from: 'resistor:0', to: 'D13', color: C.b }] },
  { key: 'out5', name: '5 V out', label: '5 V out', side: 'left', need: 'base', what: 'Spare 5 V for other parts, such as the touchscreen.', how: 'A version 1 board doesn’t have this connection.',
    pins: [{ ...ground('out5:0'), pin: '−' }, { ...five('out5:1'), pin: '+' }] },
  { key: 'in12', name: '12 V in', label: '12 V in', side: 'left', need: 'base', part: 'LED driver, mains to 12 V', what: 'Comes from the LED driver, which makes 12 V from the mains.', how: 'It feeds the converter, and the converter feeds everything else.',
    pins: [{ pin: '−', to: 'GND', color: C.minus, from: 'in12:0', end: 'buck:0' }, { pin: '+', to: '12 V, to the converter', color: C.c, from: 'in12:1', end: 'buck:1' }] },
];
/** what the live board needs to draw them */
export const wires = Object.fromEntries(onBoard.map((o) => [o.key, [...o.pins.filter((p) => p.from && p.end).map((p) => ({ from: p.from!, to: p.end!, color: p.color!, thin: p.color === C.plus || p.color === C.minus })), ...(o.also ?? [])]]));
export const labels = onBoard.map((o) => ({ key: o.key, text: o.label, side: o.side }));
