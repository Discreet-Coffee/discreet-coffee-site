// Every guide, in the order people need them: the Guides page and llms.txt are made from it.
export const groups = [
  {
    id: 'start', title: 'Start here', intro: 'Decide if this is a project for you.',
    pages: [
      { href: '/pull-a-shot', title: 'Pull a shot', text: 'Try the real firmware and touchscreen in your browser, before you build anything.' },
      { href: '/why-discreet', title: 'Why Discreet', text: 'What it is, what it isn\'t, and which parts you need for the features you want.' },
      { href: '/features', title: 'Features', text: 'Ask for a shot, see what it does when something goes wrong, and the whole list.' },
      { href: '/touchscreen', title: 'Touchscreen', text: 'The real program of the optional 7 inch screen, to touch.' },
    ],
  },
  {
    id: 'build', title: 'Build', intro: 'In this order. How it fits inside your machine is up to you.',
    pages: [
      { href: '/plan', title: 'Plan your build', text: 'Pick what it should do, and get the parts, the price, the wiring and the steps for exactly that.' },
      { href: '/pid-only', title: 'PID only build', text: 'Just the steady temperature: no triac, no pressure sensor, no touchscreen. From the bare board to first start, on one page.' },
      { href: '/hardware', title: 'Parts list', text: 'Every part, with pictures and guide prices, and the Discreet PCB.' },
      { href: '/wiring', title: 'Wiring', text: 'The board in 3D: tap a part to see its wires. A diagram, every pin, and how to add the relay and load cell to version 1.' },
      { href: '/install', title: 'Install the firmware', text: 'One button for the ESP32 and one for the SD card, from your browser.' },
      { href: '/screen-install', title: 'Flash the touchscreen', text: 'The same for the optional 7 inch screen, with photos.' },
      { href: '/bench-test', title: 'Bench test and first start', text: 'Checklists for before and after you plug it in, and a page that listens to your ESP32.' },
      { href: '/make-the-cables', title: 'Make the cables', text: 'The few cables that don’t come ready made: which wire, which connectors, which tools, and how to crimp them.' },
      { href: '/wire-it-in', title: 'Wire it in', text: 'The machine in 3D with its top off: which plugs come off, what each one goes on, and where the sensors go.' },
      { href: '/first-boot', title: 'First boot', text: 'Know your OPV, practise the install test, then let the machine test itself.' },
      { href: '/set-up', title: 'Set it up', text: 'The settings that make it fit your machine, in order, and a backup.' },
      { href: '/updates', title: 'Build videos', text: 'Watch it being fitted, and see how the project has grown.' },
      { href: '/other-machines', title: 'In other machines', text: 'It isn\'t only for a Gaggia. Here it is inside a Quick Mill Pippa.' },
    ],
  },
  {
    id: 'use', title: 'Use', intro: 'Now make coffee.',
    pages: [
      { href: '/user-guide', title: 'User guide', text: 'Every page and every feature. The pictures work: tap one.' },
      { href: '/dial-in', title: 'Dial in your own bag', text: 'Tell it how two shots went, and it works out your next grinder setting.' },
      { href: '/read-your-shot', title: 'Read your shot', text: 'What the graph tells you. Drop a shot of your own, and it’s explained.' },
      { href: '/draw-a-profile', title: 'Draw a profile', text: 'Drag the line, see the shot it makes, and save it for your machine or share it.' },
      { href: '/pressure-profiles', title: 'Pressure profiles', text: 'How profiles work, the templates, and the file format.' },
      { href: '/brew-by-weight', title: 'Brew by weight', text: 'A load cell, a Bluetooth scale or no scale at all, and what weight offset does.' },
      { href: '/predicted-weight', title: 'Predicted weight', text: 'Stop on weight with no scale, and teach it your machine.' },
    ],
  },
  {
    id: 'help', title: 'Fix and extend', intro: 'When something isn\'t right, or you want to build on it.',
    pages: [
      { href: '/troubleshooting', title: 'Troubleshooting', text: 'Find your symptom and what to check first.' },
      { href: '/beep-codes', title: 'Beeps and codes', text: 'What the beeps and every code mean, and what to do.' },
      { href: '/faq', title: 'FAQ', text: 'Short answers to common questions.' },
      { href: '/developers', title: 'For developers', text: 'The web API, with the real firmware to try it on, and how the code is laid out.' },
    ],
  },
];
