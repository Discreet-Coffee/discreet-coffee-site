// The codes, copied from docs/beep_cheat_sheet.html in Discreet_v2.0. Since V2.4.0 the beeps only say how
// serious it is (2 long, 2 short, 1 short), so there is no pattern for each code any more.

export const errors = [
  { code: 'E1', what: 'No pressure', does: 'The pump ran 4 s with almost no pressure. The shot stops.', fix: 'Check the water tank and that the portafilter is locked in. Normal if you flush the group with no portafilter. Clears when the brew switch goes off.' },
  { code: 'E2', what: 'Too much pressure at the start', does: 'The pressure went to about 12 bar in the first 3 seconds of a shot, and stayed there. The shot stops.', fix: 'Is a blind basket still in? If not, check that the brew solenoid opens, and check the pressure sensor plug and wiring. Clears when the brew switch goes off. (12 bar between shots, or later in a shot, is not an error.)' },
  { code: 'E3', what: 'No temperature reading', does: 'The thermocouple is not reading. The heater is off.', fix: 'Check the thermocouple and its board. Clears after 5 s of good readings.' },
  { code: 'E4', what: 'No Wi-Fi', does: 'No longer used: since version 2.2.1 the machine starts its own Wi-Fi network instead (heads-up H8).', fix: 'Update to the latest firmware.' },
  { code: 'E5', what: 'No SD card', does: 'The built-in settings are used. Sounds once.', fix: 'Reseat the card (FAT32). Without the card the machine has no Wi-Fi details, so it also runs its own network, Discreet Coffee.' },
  { code: 'E6', what: 'Over-temperature', does: 'Above 170 °C. The heater is locked off until the machine is switched off.', fix: 'Switch off and let it cool. Check for a stuck-on heater relay (SSR) or a loose thermocouple before using it again.' },
  { code: 'E7', what: 'Heater not heating', does: 'The heater was full on for 5 minutes with under 5 °C rise. It is locked off until the machine is switched off.', fix: 'Check the heater relay (SSR), its wiring, and the boiler thermostat or thermal fuse. Switch off and on to retry.' },
  { code: 'E8', what: 'Maximum shot time', does: '90 s reached. The shot stops and the pressure is released.', fix: 'Turn the brew switch off. If it happens on a normal shot, check the grind, dose and scale.' },
  { code: 'E9', what: 'Update failed', does: 'A Wi-Fi update did not finish. The old firmware keeps running. Sounds once.', fix: 'Try the update again, with the machine close to the router.' },
  { code: 'E10', what: 'Problem with the scale', does: 'The scale would not settle at zero before the shot, or stopped answering. The pump waits.', fix: 'Turn the brew switch off and check the scale (nothing touching it, cup still, wiring). Or tap Continue on the screen: the shot runs with no weight stop, so you end it yourself.' },
  { code: 'E11', what: 'The machine crashed', does: 'The controller restarted in the middle of a coffee. The pump is still on, so the coffee isn\'t lost, but it won\'t stop by itself.', fix: 'You are in control: turn the brew switch off when your cup is ready. If it happens again, tell us on the Discord.' },
];

export const headsUps = [
  { code: 'H1', what: 'Bluetooth scale lost', does: 'A shot that is running carries on with no weight stop, so turn the brew switch off yourself.', fix: 'Check the scale is on and charged. You hear 1 short beep when it reconnects.' },
  { code: 'H2', what: 'Scale failed the zero check', does: 'No longer used: since 3 Dec 2026 this is error E10.', fix: 'Keep hands and cup still at the start of the shot. Check nothing touches the scale.' },
  { code: 'H3', what: 'Scale reading not believable', does: 'Unexpected weight on the scale: it climbed faster than 8 g a second, or dropped. The shot carries on with no weight stop, so turn the brew switch off yourself.', fix: 'Check the cup is not being knocked and the load cell is not touching anything.' },
  { code: 'H4', what: 'Load cell not responding', does: 'No readings from the load cell board during a shot. The shot carries on with no weight stop, so turn the brew switch off yourself.', fix: 'Check the load cell board wiring.' },
  { code: 'H5', what: 'Settings file damaged, backup used', does: 'config.json could not be read. The last good copy was used.', fix: 'Check the Settings page and save it once.' },
  { code: 'H6', what: 'Settings reset to defaults', does: 'There is no readable settings file on the card.', fix: 'Copy your config.json back onto the card, or enter your settings again.' },
  { code: 'H7', what: 'Memory low', does: 'The machine is running short of memory. It carries on as normal; this is an early warning.', fix: 'Screenshot the bottom of the Settings page and send it to the developer.' },
  { code: 'H8', what: 'Running its own Wi-Fi', does: 'It could not join your Wi-Fi at start-up, or lost it for 10 s, so it started its own network, Discreet Coffee (password discreetcoffee). Everything still works: the touchscreen joins it, and a phone on it opens 192.168.4.1. It tries your Wi-Fi every minute and asks before switching back.', fix: 'Check the router, and the Wi-Fi name and password (touchscreen: Settings, WI-FI, MACHINE WI-FI).' },
  { code: 'H9', what: 'Brew switch was on at start-up', does: 'After a power cut, an update or a restart the pump waits, so it can\'t start by itself. Not given in PID only mode.', fix: 'Turn the brew switch off, then on when you are ready.' },
];

// The pump waits for an answer, or a test wants something: 2 short beeps, no code.
export const waiting = [
  { what: 'Maintenance', when: 'You started a shot in Maintenance (30 °C). Cancel it or carry on, on the screen or the web page.' },
  { what: 'Water may be low', when: 'The machine counts little water left in the tank. Look in the tank, then answer on the screen or the web page: not empty yet, it’s empty, or refilled. Or turn the brew switch off and on again to carry on.' },
  { what: 'Steaming finished', when: 'You shut the steam valve, so it’s back in brew mode. Flush the boiler: it’s far too hot for coffee.' },
  { what: 'Steam is on', when: 'You turned the brew switch on with steam on, and the pump stays off. Turn the switch off, then go back to brew first.' },
  { what: 'A test', when: 'It wants something from you: turn the brew switch off, or answer its question.' },
];
