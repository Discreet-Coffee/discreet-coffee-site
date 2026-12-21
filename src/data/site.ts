// One place for names, links and status. Change things here, not in the pages.

export const site = {
  name: 'Discreet Coffee',
  tagline: 'Open-source ESP32 espresso controller for the Gaggia Classic',
  description:
    'Discreet is a free, open-source Gaggia Classic mod: an ESP32 controller adding PID, pressure profiling, pre-infusion, bloom, brew by weight and a touchscreen.',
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
  { href: '/features', label: 'Features' },
  { href: '/touchscreen', label: 'Touchscreen' },
  { href: '/pressure-profiles', label: 'Profiles' },
  {
    href: '/wiki', label: 'Wiki',
    children: [
      { href: '/hardware', label: 'Hardware' },
      { href: '/wiring', label: 'Wiring' },
      { href: '/install', label: 'Install' },
      { href: '/screen-install', label: 'Flash the screen' },
      { href: '/beep-codes', label: 'Beep codes' },
      { href: '/predicted-weight', label: 'Predicted weight' },
    ],
  },
  { href: '/updates', label: 'Updates' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
];
