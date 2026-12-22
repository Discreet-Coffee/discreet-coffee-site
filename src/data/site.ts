// One place for names, links and status. Change things here, not in the pages.

export const site = {
  name: 'Discreet Coffee',
  tagline: 'An open-source ESP32 framework for espresso machines',
  description:
    'Discreet is a free, open-source ESP32 espresso controller, developed on the Gaggia Classic: PID, pressure profiling, brew by weight and a touchscreen.',
  // Skorch's mission statement (2026-12-22). Used on the home page and /why-discreet.
  mission:
    'To put advanced espresso control within reach of affordable machines, wherever in the world you happen to be.',
  url: 'https://discreetcoffee.co.uk',
};

export const links = {
  discord: 'https://discord.com/invite/aN7hD7hzYs',
  github: 'https://github.com/Discreet-Coffee',
  firmware: 'https://github.com/Discreet-Coffee/Discreet_v2.0',
  firmwareV1: 'https://github.com/Discreet-Coffee/Discreet',
  screen: 'https://github.com/Discreet-Coffee/Screen_Discreet',
  // The current release. When a new one comes out, change these three (the file names include the version)
  release: 'https://github.com/Discreet-Coffee/Discreet_v2.0/releases/tag/v2.2.1',
  fullFlash:
    'https://github.com/Discreet-Coffee/Discreet_v2.0/releases/download/v2.2.1/Discreet_V2.2.1_full_flash_at_0x0.bin',
  sdcard: 'https://github.com/Discreet-Coffee/Discreet_v2.0/releases/download/v2.2.1/Discreet_V2.2.1_sdcard.zip',
  screenFullFlash:
    'https://github.com/Discreet-Coffee/Screen_Discreet/releases/download/v1.3.3/Screen_Discreet_V1.3.3_full_flash_at_0x0.bin',
  screenRelease: 'https://github.com/Discreet-Coffee/Screen_Discreet/releases/tag/v1.3.3',
  esptool: 'https://espressif.github.io/esptool-js/',
};

// Shown in a banner at the top of the Install page. Set to '' to hide it.
export const status =
  'Version 2.2.1 adds the machine’s own Wi-Fi: no editing on the SD card, and the Wi-Fi is set from the touchscreen. Version 2.1.2 was tested over many shots on the author’s machine; 2.2.1 has had less testing. If you find a problem, tell us on the Discord.';

// The top menu. An item with children shows them in a drop-down (and on its own page).
export type NavItem = { href: string; label: string; children?: { href: string; label: string }[] };
export const nav: NavItem[] = [
  { href: '/why-discreet', label: 'Why Discreet' },
  {
    href: '/features', label: 'Features',
    children: [
      { href: '/features', label: 'What it does' },
      { href: '/touchscreen', label: 'Touchscreen' },
      { href: '/pressure-profiles', label: 'Pressure profiles' },
      { href: '/predicted-weight', label: 'Predicted weight' },
    ],
  },
  {
    href: '/wiki#build', label: 'Build',
    children: [
      { href: '/hardware', label: 'Parts list' },
      { href: '/wiring', label: 'Wiring' },
      { href: '/install', label: 'Install the firmware' },
      { href: '/screen-install', label: 'Flash the touchscreen' },
      { href: '/bench-test', label: 'Bench test' },
      { href: '/first-boot', label: 'First boot' },
      { href: '/updates', label: 'Build videos' },
    ],
  },
  { href: '/user-guide', label: 'User guide' },
  {
    href: '/wiki#help', label: 'Help',
    children: [
      { href: '/troubleshooting', label: 'Troubleshooting' },
      { href: '/beep-codes', label: 'Beep codes' },
      { href: '/faq', label: 'FAQ' },
      { href: '/contact', label: 'Contact' },
      { href: '/developers', label: 'For developers' },
      { href: '/wiki', label: 'All guides' },
    ],
  },
];
