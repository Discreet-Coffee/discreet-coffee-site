// One place for names, links and status. Change things here, not in the pages.

export const site = {
  name: 'Discreet Coffee',
  tagline: 'Open-source ESP32 espresso controller for the Gaggia Classic',
  description:
    'Discreet is an open-source ESP32 controller for the Gaggia Classic and most single boiler espresso machines: PID temperature control, pressure profiling, pre-infusion, bloom, brew by weight and a 7 inch touchscreen.',
  url: 'https://discreetcoffee.co.uk',
};

export const links = {
  discord: 'https://discord.com/invite/aN7hD7hzYs',
  github: 'https://github.com/Discreet-Coffee',
  firmware: 'https://github.com/Discreet-Coffee/Discreet_v2.0',
  firmwareV1: 'https://github.com/Discreet-Coffee/Discreet',
  screen: 'https://github.com/Discreet-Coffee/Screen_Discreet',
  fullFlash:
    'https://github.com/Discreet-Coffee/Discreet_v2.0/raw/main/builds/Discreet_V2_full_flash_at_0x0.bin',
  sdcard: 'https://github.com/Discreet-Coffee/Discreet_v2.0/tree/main/builds/sdcard_ready',
  esptool: 'https://espressif.github.io/esptool-js/',
  provenTag: 'https://github.com/Discreet-Coffee/Discreet_v2.0/tree/v2.0-first-good-shot',
};

// Shown in a banner at the top of the Install page. Set to '' to hide it.
export const status =
  'Version 2 is in testing. The newest changes are on the author’s machine but not fully tested yet. For the last version proven on a machine, use the v2.0-first-good-shot tag.';

export const nav = [
  { href: '/features', label: 'Features' },
  { href: '/touchscreen', label: 'Touchscreen' },
  { href: '/pressure-profiles', label: 'Profiles' },
  { href: '/hardware', label: 'Hardware' },
  { href: '/install', label: 'Install' },
  { href: '/beep-codes', label: 'Beep codes' },
  { href: '/faq', label: 'FAQ' },
];
