// Where each picture of the touchscreen in the guides comes alive: what the machine is like (o, world, memory), and what somebody did to get there (go).
// t is a person at the machine (live.js): tap(words, which one), brew(on), run(ms) lets time pass, cut(true) the Wi-Fi drops, steam() is how far steaming is. The rest is the real programs' own doing.
const advanced = (t) => { t.tap('Settings'); t.tap('ADVANCED', 1); }, profile = (t, name) => { t.tap('Profiles'); t.run(400); t.tap(name); };
export const SETTLE = 9000;                                                 // how long the touchscreen takes to say hello and put its messages away
export const SCENES = {
  brew: { say: 'A shot is running. It stops by itself at 36 grams.', on: true, go(t) { t.brew(true); t.run(15000); } },
  dark: { say: 'A shot is running, in dark mode. The switch for it is under Settings.', on: true, memory: { darkMode: 1 }, go(t) { t.brew(true); t.run(15000); } },
  lost: { say: 'The screen can’t hear the machine, and the shot carries on. Wait a moment, and it’s back.', on: true, go(t) { t.brew(true); t.run(11500); t.cut(true); t.run(7000); t.later(7000, () => t.cut(false)); } },
  weigh: { say: 'Tap the one that weighs your shots.', go(t) { t.tap('CHANGE'); } },
  controls: { go(t) { t.tap('Controls'); } },
  profiles: { say: 'Tap another profile to see its graph.', go(t) { profile(t, 'Blooming Espresso'); t.tap('USE THIS'); t.run(3500); profile(t, 'Blooming Espresso'); } },
  editor: { say: 'Tap a step to change it, and watch the graph.', go(t) { profile(t, 'Blooming Espresso'); t.tap('EDIT'); } },
  step: { say: 'Change something, then tap DONE.', go(t) { profile(t, 'Blooming Espresso'); t.tap('EDIT'); t.tap('STEP 3'); } },
  maintenance: { say: 'The brew switch is on, and it asks first.', on: true, o: { settings: { profile: 'Maintenance' }, boiler: 30 }, go(t) { t.brew(true); t.run(6500); } },
  steam: { say: 'Somebody is steaming milk. In a moment they shut the valve. Watch the blue line, and what the machine does by itself.', world: 'basket=none', go(t) { t.tap('STEAM'); for (let i = 0; i < 160 && t.steam() !== 'ready'; i++) t.run(500); t.run(1500); t.set('steam=1'); t.run(14000); t.later(9000, () => t.set('steam=0')); } },
  tank: { say: 'The brew switch is on, and it asks first.', on: true, o: { tank: 420, files: { 'tank.json': '{"countedG":1900,"rate":1,"offsetG":0,"table":0}' } }, go(t) { t.brew(true); t.run(8000); } },
  flush: { say: 'Now turn the brew switch on. The pump simply runs.', world: 'basket=none', go(t) { t.tap('FLUSH'); t.run(4500); } },
  settings: { go(t) { t.tap('Settings'); } },
  pid: { go(t) { t.tap('Settings'); t.tap('PID', 1); } },
  advanced: { go: advanced },
  wifi: { go(t) { t.tap('Settings'); t.tap('WI-FI', 1); t.run(3000); } },
  alert: { say: 'It stopped the shot by itself. Tap OK, then turn the brew switch off.', on: true, go(t) { t.brew(true); t.run(500); t.set('sensor=4095'); t.run(9000); } },
  opv: { say: 'Tap START, then turn the brew switch on within 10 seconds.', world: 'basket=blind', o: { boiler: 40 }, go(t) { advanced(t); t.tap('TEST OPV'); } },
  install: { say: 'The test is running. Leave the brew switch on until it says so.', on: true, world: 'basket=blind', o: { settings: { profile: 'Maintenance' }, boiler: 22 }, go(t) { advanced(t); t.tap('NEW INSTALL'); t.run(800); t.tap('START'); t.run(600); t.brew(true); t.run(19000); } },
  heater: { say: 'The heater’s turn. On a real machine this takes a few minutes, so it does here.', world: 'basket=blind', o: { settings: { profile: 'Maintenance' }, boiler: 22 }, go(t) { advanced(t); t.tap('NEW INSTALL'); t.run(800); t.tap('START'); t.run(600); t.brew(true); for (let i = 0; i < 90 && t.phase() !== 'switchOff'; i++) t.run(1000); t.brew(false); t.run(120000); } },
};
