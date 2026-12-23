// Beep codes, copied from docs/beep_cheat_sheet.html in Discreet_v2.0.
// L = long beep, S = short beep, space = pause.

export const errors = [
  { code: 'E1', pattern: 'LL S', what: 'No pressure', does: 'The pump ran 4 s with almost no pressure. The shot stops.', fix: 'Check the water tank and that the portafilter is locked in. Normal if you flush the group with no portafilter. Clears when the brew switch goes off.' },
  { code: 'E2', pattern: 'LL SS', what: 'Too much pressure at the start', does: 'The pressure went to about 12 bar in the first 3 seconds of a shot, and stayed there. The shot stops.', fix: 'Is a blind basket still in? If not, check that the brew solenoid opens, and check the pressure sensor plug and wiring. Clears when the brew switch goes off. (12 bar between shots, or later in a shot, is not an error.)' },
  { code: 'E3', pattern: 'LL SSS', what: 'No temperature reading', does: 'The thermocouple is not reading. The heater is off.', fix: 'Check the thermocouple and its board. Clears after 5 s of good readings.' },
  { code: 'E4', pattern: 'LL SSSS', what: 'No Wi-Fi', does: 'No longer used: since version 2.2.1 the machine starts its own Wi-Fi network instead (heads-up H8).', fix: 'Update to the latest firmware.' },
  { code: 'E5', pattern: 'LL SSSSS', what: 'No SD card', does: 'The built-in settings are used. Sounds once.', fix: 'Reseat the card (FAT32). Without the card the machine has no Wi-Fi details, so it also runs its own network, Discreet Coffee.' },
  { code: 'E6', pattern: 'LL SSSSSS', what: 'Over-temperature', does: 'Above 170 °C. The heater is locked off until the machine is switched off.', fix: 'Switch off and let it cool. Check for a stuck-on heater relay (SSR) or a loose thermocouple before using it again.' },
  { code: 'E7', pattern: 'LL SSSSSSS', what: 'Heater not heating', does: 'The heater was full on for 5 minutes with under 5 °C rise. It is locked off until the machine is switched off.', fix: 'Check the heater relay (SSR), its wiring, and the boiler thermostat or thermal fuse. Switch off and on to retry.' },
  { code: 'E8', pattern: 'LL SSSSSSSS', what: 'Shot too long', does: '90 s reached. The shot stops and the pressure is released.', fix: 'Turn the brew switch off. If it happens on a normal shot, check the grind, dose and scale.' },
  { code: 'E9', pattern: 'LL SSSSSSSSS', what: 'Update failed', does: 'A Wi-Fi update did not finish. The old firmware keeps running. Sounds once.', fix: 'Try the update again, with the machine close to the router.' },
  { code: 'E10', pattern: 'LL SSSSSSSSSS', what: 'Problem with the scale', does: 'The scale would not settle at zero before the shot, or stopped answering. The pump waits.', fix: 'Turn the brew switch off and check the scale (nothing touching it, cup still, wiring). Or tap Continue on the screen: the shot runs with predicted weight if you have switched it on, otherwise with no weight stop.' },
];

export const headsUps = [
  { code: 'H1', pattern: 'S L', what: 'Bluetooth scale lost', does: 'The shot carries on with predicted weight if you have switched it on, otherwise with no weight stop until the scale reconnects.', fix: 'Check the scale is on and charged. You hear good news 3 when it reconnects.' },
  { code: 'H2', pattern: 'SS L', what: 'Scale failed the zero check', does: 'No longer used: since 3 Dec 2026 this is error E10.', fix: 'Keep hands and cup still at the start of the shot. Check nothing touches the scale.' },
  { code: 'H3', pattern: 'SSS L', what: 'Brew by weight disabled', does: 'Unexpected weight on the scale: it climbed faster than 8 g a second, or dropped. The shot carries on with predicted weight if you have switched it on, otherwise with no weight stop.', fix: 'Check the cup is not being knocked and the load cell is not touching anything.' },
  { code: 'H4', pattern: 'SSSS L', what: 'Load cell not responding', does: 'No readings from the load cell board during a shot. The shot carries on with predicted weight if you have switched it on, otherwise with no weight stop.', fix: 'Check the load cell board wiring.' },
  { code: 'H5', pattern: 'SSSSS L', what: 'Settings backup used', does: 'config.json could not be read. The last good copy was used.', fix: 'Check your settings on the Config page and save them once.' },
  { code: 'H6', pattern: 'SSSSSS L', what: 'Settings reset to defaults', does: 'There is no readable settings file on the card.', fix: 'Copy your config.json back onto the card, or enter your settings again.' },
  { code: 'H7', pattern: 'SSSSSSS L', what: 'Memory low', does: 'The machine is running short of memory. It carries on as normal; this is an early warning.', fix: 'Screenshot the bottom of the Tuning page and send it to the developer.' },
  { code: 'H8', pattern: 'SSSSSSSS L', what: 'Running its own Wi-Fi', does: 'It could not join your Wi-Fi at start-up, or lost it for 10 s, so it started its own network, Discreet Coffee (password discreetcoffee). Everything still works: the touchscreen joins it, and a phone on it opens 192.168.4.1. It tries your Wi-Fi every minute and asks before switching back.', fix: 'Check the router, and the Wi-Fi name and password (touchscreen: Tuning, WI-FI, MACHINE WI-FI).' },
  { code: 'H9', pattern: 'SSSSSSSSS L', what: 'Brew switch was on at start-up', does: 'The pump waits, so it can\'t start by itself after a restart or a power cut.', fix: 'Turn the brew switch off, then on when you are ready.' },
];

export const goodNews = [
  { code: '1', pattern: 'S', what: 'SD card found', when: 'At start-up.' },
  { code: '2', pattern: 'SS', what: 'Wi-Fi connected', when: 'At start-up.' },
  { code: '3', pattern: 'SSS', what: 'Bluetooth scale connected', when: 'When the scale pairs.' },
  { code: '4', pattern: 'SSSS', what: 'Steam ready', when: 'Steam temperature reached.' },
  { code: '5', pattern: 'SSSSS', what: 'Maintenance: the pump is waiting', when: 'You started a shot in Maintenance (30 °C). Cancel it or carry on, on the screen or the web page.' },
  { code: '6', pattern: 'SSSSSS', what: 'Water may be low: the pump is waiting', when: 'You started a shot and the machine counts little water left in the tank. Check it, then carry on or cancel, on the screen or the web page. Or turn the brew switch off and on again to carry on.' },
];
