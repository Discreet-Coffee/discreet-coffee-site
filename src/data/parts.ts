// The complete parts list for one Discreet build, from the owner's parts spreadsheet
// (Google Sheet "Discreet parts", 4 Dec 2026). Prices are guide prices in US dollars.
// Change the list here; the Hardware page builds its tables from it.

import type { ImageMetadata } from 'astro';
import esp32 from '../assets/parts/esp32.png';
import max6675 from '../assets/parts/max6675.png';
import ssr from '../assets/parts/ssr.png';
import dimmer from '../assets/parts/dimmer.png';
import pressureSensor from '../assets/parts/pressure_sensor.png';
import sdModule from '../assets/parts/sd_module.png';
import sdCard from '../assets/parts/sd_card.png';
import loadCell from '../assets/parts/load_cell.png';
import flatWire from '../assets/parts/flat_wire.jpg';
import pcb from '../assets/parts/pcb_v2.jpg';
import relay from '../assets/parts/relay.png';
import buzzer from '../assets/parts/buzzer.png';
import transistor from '../assets/parts/transistor.png';
import resistor from '../assets/parts/resistor.png';
import capacitor from '../assets/parts/capacitor.png';
import ledDriver from '../assets/parts/led_driver.png';
import buck from '../assets/parts/buck.png';
import screen from '../assets/parts/screen.png';
import braidedHose from '../assets/parts/braided_hose.jpg';
import barbFitting from '../assets/parts/barb_fitting.png';
import tee from '../assets/parts/tee.jpg';
import hoseClamps from '../assets/parts/hose_clamps.png';
import femaleHeaders from '../assets/parts/female_headers.png';
import maleHeaders from '../assets/parts/male_headers.png';
import terminal2 from '../assets/parts/terminal_2pin.png';
import terminal3 from '../assets/parts/terminal_3pin.png';
import piggyback from '../assets/parts/piggyback_spades.png';
import forkTerminals from '../assets/parts/fork_terminals.png';
import spadeTerminals from '../assets/parts/spade_terminals.png';
import siliconeWire from '../assets/parts/silicone_wire.png';
import thermalPaste from '../assets/parts/thermal_paste.png';
import clampPliers from '../assets/parts/clamp_pliers.png';

import type { Need } from './board';
export interface Part {
  name: string;
  detail?: string;    // the variant to buy, or a note
  must?: string;      // shown first, in bold red: buy the wrong one and something can break
  qty?: string;       // blank where the sheet gives none
  priceUsd?: number;  // guide price; left out where we have none (shown as a dash, not in the total)
  photo: ImageMetadata;
  need: Need;         // what it is for: 'base' is in every build, down to temperature control on its own
}

export interface PartGroup {
  title: string;
  parts: Part[];
}

export const partGroups: PartGroup[] = [
  {
    title: 'Controller electronics',
    parts: [
      { name: 'Discreet PCB', need: 'base', detail: 'Cost varies: ask on the Discord for a spare, or order one from PCBWay or JLCPCB with the Gerber files from the Discord', qty: '1', priceUsd: 10.0, photo: pcb },
      { name: 'ESP32 DevKit (ESP-WROOM-32)', need: 'base', detail: 'The version with EN and VIN at one end and D23 and 3V3 at the other. Match the pin layout shown below.', qty: '1', priceUsd: 8.02, photo: esp32 },
      { name: 'MAX6675 module and K-type thermocouple', need: 'base', detail: 'M4 thread for the Gaggia Classic Pro', qty: '1', priceUsd: 1.93, photo: max6675 },
      { name: 'Solid state relay', need: 'base', detail: 'SSR-40DA', qty: '1', priceUsd: 4.02, photo: ssr },
      { name: 'AC dimmer module, 1 channel', need: 'pump', detail: '4 A, 400 V', qty: '1', priceUsd: 4.97, photo: dimmer },
      { name: 'Pressure sensor (transmitter)', need: 'pump', must: 'The output must be 0 to 3.3 V', detail: '0 to 1.2 MPa (12 bar), 5 V supply. Its thread must match the hose barb fitting', qty: '1', priceUsd: 11.12, photo: pressureSensor },
      { name: 'SD card module', need: 'base', detail: '"TF card" module', qty: '1', priceUsd: 1.0, photo: sdModule },
      { name: 'SD card', need: 'base', detail: '32 GB or smaller', priceUsd: 3.0, photo: sdCard },
      { name: '5 V relay module', need: 'relay', detail: '5 V coil (marked 05VDC, not the 03VDC in the photo), with an optocoupler, a High/Low jumper, and an input that works from a 3.3 V signal', priceUsd: 2.0, photo: relay },
      { name: '3 V active buzzer', need: 'base', qty: '1', priceUsd: 1.5, photo: buzzer },
      { name: 'Transistor', need: 'base', detail: 'PN2222', qty: '1', priceUsd: 1.1, photo: transistor },
      { name: '1 kΩ resistor', need: 'base', qty: '1', priceUsd: 1.0, photo: resistor },
      { name: '10 µF capacitor', need: 'base', qty: '1', priceUsd: 1.5, photo: capacitor },
    ],
  },
  {
    title: 'Load cell',
    parts: [
      { name: '1 kg load cell and HX711 board', need: 'cell', qty: '1', priceUsd: 1.0, photo: loadCell },
      { name: 'Flat ribbon wire', need: 'cell', detail: 'For the load cell: runs from the load cell under the drip tray up into the machine. Not essential, but it keeps the wiring tidy', qty: '1', priceUsd: 1.0, photo: flatWire },
    ],
  },
  {
    title: 'Power',
    parts: [
      { name: 'LED driver, mains to 12 V', need: 'base', qty: '1', priceUsd: 1.0, photo: ledDriver },
      { name: 'SY8205 buck converter', need: 'base', detail: '12 V to 5 V', qty: '1', priceUsd: 2.47, photo: buck },
    ],
  },
  {
    title: 'Touchscreen',
    parts: [
      { name: 'Waveshare ESP32-S3 Touch LCD 7B', need: 'screen', detail: '7 inch, 1024 x 600, the version with 2 USB ports', priceUsd: 55.0, photo: screen },
    ],
  },
  {
    title: 'Plumbing',
    parts: [
      { name: 'Braided hose to fit your machine', need: 'pump', detail: 'Must handle 12 bar. The Gaggia Classic Pro uses 6 mm.', priceUsd: 12.03, photo: braidedHose },
      { name: 'Female hose barb fitting', need: 'pump', detail: 'This is what connects to the pressure sensor. Each listing could be different, so make sure the two threads match. Barb size to match your hose.', priceUsd: 1.51, photo: barbFitting },
      { name: 'Tee piece to fit your machine', need: 'pump', detail: 'For the Gaggia Classic Pro with 6 mm hose, a 6 mm tee', priceUsd: 1.9, photo: tee },
      { name: '304 stainless single-ear hose clamps', need: 'pump', detail: '8.3 to 10 mm, pack of 10', qty: '1', priceUsd: 3.83, photo: hoseClamps },
    ],
  },
  {
    title: 'Connectors and wire',
    parts: [
      { name: 'Female pin headers, 2.54 mm', need: 'base', detail: '1 x 4, 1 x 5, 1 x 6, 1 x 7 and 1 x 15 pin, packs of 10', qty: '1 of each', priceUsd: 5.0, photo: femaleHeaders },
      { name: 'Male pin header strip, 2.54 mm', need: 'base', priceUsd: 1.0, photo: maleHeaders },
      { name: 'Plug-in screw terminals, 5.08 mm, 2 pin', need: 'base', detail: '5 pairs. The shop photo may not show the right pin orientation.', qty: '1', priceUsd: 2.27, photo: terminal2 },
      { name: 'Plug-in screw terminals, 5.08 mm, 3 pin', need: 'base', detail: '5 pairs. The shop photo may not show the right pin orientation.', qty: '1', priceUsd: 2.81, photo: terminal3 },
      { name: 'Piggyback female spade connectors', need: 'base', detail: 'Pack of 20', priceUsd: 0.86, photo: piggyback },
      { name: 'Fork crimp terminals', need: 'base', detail: 'SV1.25-4S, pack of 50', qty: '1', priceUsd: 1.16, photo: forkTerminals },
      { name: '6.3 mm spade terminals, male and female', need: 'base', detail: '25 pairs', qty: '1', priceUsd: 1.25, photo: spadeTerminals },
      { name: 'Heat-resistant silicone wire, 22 AWG', need: 'base', detail: '5 m', qty: '1', priceUsd: 2.31, photo: siliconeWire },
      { name: 'Heat-resistant silicone wire, 18 AWG', need: 'base', detail: '1 m', qty: '1', priceUsd: 1.86, photo: siliconeWire },
    ],
  },
  {
    title: 'Tools and supplies',
    parts: [
      { name: 'Thermal paste', need: 'base', detail: 'Check it is rated for 200 °C or more. The boiler gets much hotter than a computer does', qty: '1', priceUsd: 0.87, photo: thermalPaste },
      { name: 'Single-ear hose clamp pliers', need: 'pump', detail: '7 to 21 mm', priceUsd: 3.85, photo: clampPliers },
    ],
  },
];

const cost = (parts: Part[]) => parts.reduce((sum, p) => sum + (p.priceUsd ?? 0), 0);
export const totalUsd = cost(partGroups.flatMap((g) => g.parts));
// The three builds on the home page and in Why Discreet, worked out from the list above
export const costs = {
  temperature: cost(partGroups.flatMap((g) => g.parts).filter((p) => p.need === 'base')),
  noScreen: totalUsd - cost(partGroups.find((g) => g.title === 'Touchscreen')!.parts),
  everything: totalUsd,
};
// What one wish adds to the price (the planner)
export const costOf = (need: Need) => cost(partGroups.flatMap((g) => g.parts).filter((p) => p.need === need));
