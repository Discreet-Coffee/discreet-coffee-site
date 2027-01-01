// One place for names, links and status. Change things here, not in the pages.

export const site = {
  name: 'Discreet Coffee',
  description:
    'Discreet is a free ESP32 espresso controller, developed on the Gaggia Classic: PID, pressure profiling, brew by weight and a touchscreen.',
  // Skorch's mission statement (2026-12-22). Used on the home page and /why-discreet.
  mission:
    'To put advanced espresso control within reach of affordable machines, wherever in the world you happen to be.',
  url: 'https://discreetcoffee.co.uk',
};

// The current release. When a new one comes out, change these two numbers and the banner text below:
// the download links and the file names on the pages follow from them.
export const versions = { machine: '2.4.16', screen: '1.5.7' };

const machineRepo = 'https://github.com/Discreet-Coffee/Discreet_v2.0';
const screenRepo = 'https://github.com/Discreet-Coffee/Screen_Discreet';

export const files = {
  fullFlash: `Discreet_V${versions.machine}_full_flash_at_0x0.bin`,
  sdcard: `Discreet_V${versions.machine}_sdcard.zip`,
  screenFullFlash: `Screen_Discreet_V${versions.screen}_full_flash_at_0x0.bin`,
};

export const links = {
  discord: 'https://discord.com/invite/aN7hD7hzYs',
  github: 'https://github.com/Discreet-Coffee',
  firmware: machineRepo,
  firmwareV1: 'https://github.com/Discreet-Coffee/Discreet',
  screen: screenRepo,
  release: `${machineRepo}/releases/tag/v${versions.machine}`,
  fullFlash: `${machineRepo}/releases/download/v${versions.machine}/${files.fullFlash}`,
  sdcard: `${machineRepo}/releases/download/v${versions.machine}/${files.sdcard}`,
  screenFullFlash: `${screenRepo}/releases/download/v${versions.screen}/${files.screenFullFlash}`,
  screenRelease: `${screenRepo}/releases/tag/v${versions.screen}`,
  esptool: 'https://espressif.github.io/esptool-js/',
};

// Shown in a banner at the top of the Install page. Set to '' to hide it.
export const status =
  'New in 2.4.16: no false brew switch warning in PID only mode. Since 2.4.15 you choose what weighs your shots. Using a Bluetooth scale? Choose it once after updating. Still on 2.2.1? Please update: it’s safer. If you find a problem, tell us on the Discord.';

// The top menu. An item with children shows them in a drop-down (and on its own page).
export type NavItem = { href: string; label: string; children?: { href: string; label: string }[] };
export const nav: NavItem[] = [
  {
    href: '/pull-a-shot', label: 'Try it',
    children: [
      { href: '/pull-a-shot', label: 'Pull a shot' },
      { href: '/draw-a-profile', label: 'Draw a profile' },
      { href: '/dial-in', label: 'Dial in your own bag' },
    ],
  },
  { href: '/why-discreet', label: 'Why Discreet' },
  {
    href: '/features', label: 'Features',
    children: [
      { href: '/features', label: 'What it does' },
      { href: '/touchscreen', label: 'Touchscreen' },
      { href: '/pressure-profiles', label: 'Pressure profiles' },
      { href: '/brew-by-weight', label: 'Brew by weight' },
      { href: '/predicted-weight', label: 'Predicted weight' },
      { href: '/whats-new', label: 'What\'s new' },
    ],
  },
  {
    href: '/wiki#build', label: 'Build',
    children: [
      { href: '/plan', label: 'Plan your build' },
      { href: '/pid-only', label: 'PID only build' },
      { href: '/hardware', label: 'Parts list' },
      { href: '/wiring', label: 'Wiring' },
      { href: '/install', label: 'Install the firmware' },
      { href: '/screen-install', label: 'Flash the touchscreen' },
      { href: '/bench-test', label: 'Bench test' },
      { href: '/make-the-cables', label: 'Make the cables' },
      { href: '/wire-it-in', label: 'Wire it in' },
      { href: '/first-boot', label: 'First boot' },
      { href: '/set-up', label: 'Set it up' },
      { href: '/updates', label: 'Build videos' },
      { href: '/other-machines', label: 'In other machines' },
    ],
  },
  { href: '/user-guide', label: 'User guide' },
  {
    href: '/wiki#help', label: 'Help',
    children: [
      { href: '/troubleshooting', label: 'Troubleshooting' },
      { href: '/beep-codes', label: 'Beeps and codes' },
      { href: '/faq', label: 'FAQ' },
      { href: '/contact', label: 'Contact' },
      { href: '/developers', label: 'For developers' },
      { href: '/wiki', label: 'All guides' },
    ],
  },
];
