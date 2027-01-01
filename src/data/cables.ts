// "Make the cables" (src/pages/make-the-cables.astro): what is said at each step, and the lists. What moves is src/scripts/cables/scene.js: keep the two in the same order.
// From Skorch, 31 December 2026: the SSR's two cables (a fork, a prong, 18 AWG), the dimmer's, and the LED driver's jumper plugs. What is on every end comes from his photos (src/assets/wire/leads-*.jpg).
// The relay's two are drawn like his others: he hasn't said what is on them. 2 January 2027, from him: 22 AWG on the dimmer and the relay (a low load), and the two neutrals folded over in the blue prong.
import type { Step } from './wire';
export const steps: Step[] = [
  { chapter: 'Tools', title: 'What goes on the bench', picture: 'A green cutting mat with coils of wire, a pair of crimping pliers with red handles, a soldering iron, a screwdriver and heat-shrink. Behind them lie the connectors: forks, prongs, push-on spades, jumper plugs and a green plug.',
    text: ['Most of the job is unplugging and plugging. But the SSR, the dimmer and the LED driver don’t come with the right ends, so you make those cables first.', 'Do it at a table, with nothing plugged in.'],
    note: '**Prong or spade?** A prong is the flat blade (male). A push-on spade is the sleeve that slides over it (female). Both are 6.3 mm.' },
  { chapter: 'SSR', title: 'Cut two wires and strip the ends', picture: 'Crimping pliers pull the end of the insulation off an orange wire, with the stripper holes near their handles. About 7 mm of bare copper is left.',
    text: ['Take **18 AWG** silicone wire. These two carry the heater’s current, so don’t go thinner.', 'Cut two the same length, long enough to reach from the SSR to the brew thermostat. Take about 7 mm of insulation off each end, and twist the strands together.', 'Crimping pliers like these strip wire too: use the hole marked **1.0**, near the handles.'],
    note: '**Measure in your own machine first.** Lay a bit of string where the wire will run, and add a few centimetres.' },
  { chapter: 'SSR', title: 'Crimp a fork on one end', picture: 'A red fork sits on the bare end of the orange wire, and the crimping pliers close on its red sleeve, in a rounded slot between the pivot and the handles.',
    text: ['Push the bare wire into a fork until the insulation touches the metal. Squeeze the red sleeve in the rounded slot marked **1.5**, between the pivot and the handles.', 'The fork goes under the SSR’s screw.'],
    note: '**The colour is the size.** Red goes in the 1.5 slot, and takes one wire, 18 or 22 AWG. Blue goes in the 2.5 slot, and is for thicker wire, or two wires together.' },
  { chapter: 'SSR', title: 'Crimp a prong on the other', picture: 'A red sleeve with a flat metal prong is crimped on the other end of the orange wire.',
    text: ['The other end gets a male spade: the prong. The plug that comes off the brew thermostat slides onto it.', 'Now hold the connector and pull hard on the wire.'],
    note: '**If it moves, cut it off and do it again.** A loose crimp gets hot.' },
  { chapter: 'SSR', title: 'Make the second, then screw both on', picture: 'Two orange cables, each with its fork under a screw on the mains side of the SSR and a prong on its other end.',
    text: ['Make another one just like it. Then slide both forks under the two screws on the SSR’s mains side, marked 1 and 2, and tighten them.', 'It doesn’t matter which cable goes on which.'] },
  { chapter: 'SSR', title: 'The thin pair on its other side', picture: 'The SSR with everything on it. On its low voltage side a thin black wire goes under the screw marked − and a thin red one under +, and both end in a green 2-pin plug. The two orange cables are on its mains side.',
    text: ['The other side of the SSR is low voltage, so 22 AWG is fine. Use red and black.', 'Crimp a fork on one end of each. Red goes under the SSR’s **+** screw, black under **−**.', 'Put the other ends in a green 2-pin plug and tighten its screws. It goes on the board. The LED driver’s red and black wires get a green 2-pin plug too.'],
    note: '**Check + and − against the board** before you tighten the green plug.' },
  { chapter: 'Dimmer', for: 'the pressure control', title: 'Solder three wires to the dimmer', picture: 'The dimmer lies on its face. A blue, a yellow and a white wire are soldered to the pads marked N, L and OUT, and a soldering iron touches the last one.',
    text: ['The dimmer is the triac. It has three pads at its mains end: **N**, **L** and **OUT**. Solder a wire to each one.', 'We use blue for N, yellow for L and white for OUT. Any colours will do, as long as you know which is which.', '**22 AWG** silicone wire is enough here, because the pump takes very little current. Use a smaller stripper hole than for 18 AWG. It still carries mains, so it has to be rated for that.'],
    note: '**No stray strands between the pads.** All three carry mains. If yours has screw terminals, use those instead.' },
  { chapter: 'Dimmer', for: 'the pressure control', title: 'L gets a prong, OUT gets a spade', picture: 'The yellow wire ends in a flat prong, and the white wire ends in a red push-on spade.',
    text: ['Crimp a prong on **L**. A plug from the pump goes onto it later.', 'Crimp a push-on spade on **OUT**. That one goes onto the pump itself.'] },
  { chapter: 'Dimmer', for: 'the pressure control', title: 'N gets two blue wires', picture: 'The bare ends of two blue wires are folded back on themselves, and go into the same blue-sleeved prong. One comes from the dimmer. The other is short and ends in a blue push-on spade.',
    text: ['Cut a short extra piece of the same wire and crimp a push-on spade on one end.', 'Strip its other end and the dimmer’s **N** wire twice as far as usual, about 14 mm. Twist the two together and **fold the bare part over**, so it’s twice as thick.', 'Push that into one prong with a **blue** sleeve, and crimp it in the slot marked **2.5**.', 'That way the pump and the dimmer share the neutral.'],
    note: '**Don’t skip the fold.** Two 22 AWG wires are thin for a blue prong, and can slip out. Pull on both, one at a time.' },
  { chapter: 'LED driver', title: 'Two jumper plugs on the LED driver', picture: 'The two white mains wires of the LED driver end in metal jumper plugs with a prong of their own on the back. Red and blue heat-shrink covers the crimps.',
    text: ['The LED driver has its own wires. Strip the two on its mains side.', 'Slide a piece of heat-shrink over each wire first. Then crimp on a jumper plug (a piggyback spade), push the heat-shrink over the crimp, and warm it until it’s tight.', 'These have no coloured sleeve, so they go in the jagged slots in the nose of the pliers.'],
    note: '**Heat-shrink goes on before the plug.** Afterwards it won’t fit over it.' },
  { chapter: 'Relay', for: 'the pressure release', title: 'Two more for the relay', picture: 'Two purple wires go into the relay’s COM and NC terminals. The one from COM ends in a prong, the one from NC in a push-on spade.',
    text: ['Only if you’re fitting the relay for the 3-way valve.', 'Strip both ends of two **22 AWG** wires, rated for mains. One goes in the relay’s **COM** terminal and gets a prong. The other goes in **NC** and gets a push-on spade.', 'NO stays empty.'] },
  { chapter: 'All of them', title: 'That’s the lot', picture: 'All the cables on the mat: the SSR with its two orange cables on one side and the thin red and black pair with its green plug on the other, the dimmer with its four ends, the LED driver with two, and the relay with two.',
    text: ['Before any of it goes near the machine, pull on every connector once more.', 'Then use a multimeter: every cable should beep from one end to the other.'],
    note: 'Next, [wire it into the machine](/wire-it-in).' },
];
/** what you make: [cable, how many and which wire, one end, the other end] */
export const cables = [
  ['SSR to the thermostat’s plugs', 'Two, 18 AWG', 'Fork, red', 'Prong, red'],
  ['SSR to the board', 'One red and one black, 22 AWG', 'Fork on each', 'Both in one green 2-pin plug'],
  ['LED driver, mains side', 'Its own two wires', 'Already fixed', 'Jumper plug and heat-shrink'],
  ['Dimmer, L', 'One, 22 AWG', 'Soldered', 'Prong, red'],
  ['Dimmer, OUT', 'One, 22 AWG', 'Soldered', 'Push-on spade, red'],
  ['Dimmer, N', 'One, 22 AWG', 'Soldered', 'Folded over, in a blue prong with the next one'],
  ['Neutral to the pump', 'One, short, 22 AWG', 'Folded over, in the same blue prong', 'Push-on spade'],
  ['Relay, COM', 'One, 22 AWG', 'Bare, in the screw terminal', 'Prong, red'],
  ['Relay, NC', 'One, 22 AWG', 'Bare, in the screw terminal', 'Push-on spade, red'],
];
export const tools = [
  ['Crimping pliers', 'The kind that cuts, strips and crimps. You need the slots marked 1.5 and 2.5, and stripper holes down to 0.75. Ordinary pliers don’t hold.'],
  ['Soldering iron and solder', 'For the dimmer’s three wires.'],
  ['Screwdrivers', 'A cross-head for the SSR, and a small flat one for the green plugs and the relay.'],
  ['Heat-shrink', 'And something to warm it with. A hot air gun is best.'],
  ['Multimeter', 'To check every cable before it goes in.'],
];
