# discreet-coffee-site

The website at [discreetcoffee.co.uk](https://discreetcoffee.co.uk) for
[Discreet](https://github.com/Discreet-Coffee/Discreet_v2.0), an open-source ESP32 framework for
espresso machines, developed on a Gaggia Classic.

Built with [Astro](https://astro.build) and hosted on Cloudflare Pages.

```sh
npm install
npm run dev      # preview at http://localhost:4321
npm run build    # output in dist/
```

## Cloudflare Pages settings

| Setting | Value |
| --- | --- |
| Framework preset | Astro |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Environment variable | `NODE_VERSION` = `22.23.5` (Astro needs 22.23.4 or later) |

See `CLAUDE.md` for how the site is organised.

## How to...

Every page is one file in `src/pages/`; its name is its address (`wiring.astro` is `/wiring`).
Build with `npm run build` before every push: pushing to `main` puts the site live within a minute
or two (Cloudflare runs the same build; a failed build leaves the old site up).

**Point the downloads at a new release.** Change the links in `src/data/site.ts` (`release`,
`fullFlash`, `sdcard`, and `screenFullFlash`, `screenRelease` for the touchscreen: the file names
include the version), and the `status` banner text under them. Then search the pages for the old
version number (`grep -rn "2.2.1" src/pages`) and change the file names written in the Install,
Touchscreen and Screen install pages.

**Add a page.** Copy a short page such as `src/pages/faq.astro` to a new name. Give it its own
`title` and a `description` of about 150 to 160 characters (search engines show it). Add it to the
navigation in `src/data/site.ts` if it should be in the menu, and to `src/pages/wiki.astro` if it
is a guide.

**Change the beep codes.** Edit `src/data/beeps.ts`, and the machine repository's
`docs/beep_cheat_sheet.html` the same way.

**Add a picture.** Put it in `src/assets/` and import it in the page (see `screen-install.astro`):
Astro makes smaller WebP copies when it builds. Files in `public/` are copied as they are.

**Short links.** `public/_redirects` holds `/discord` and `/github`: one line each, `from to 302`.

**The contact form.** `functions/api/contact.js` runs on Cloudflare and emails each message through
Resend. Its key and the address it sends to are set in Cloudflare (Settings > Variables and
secrets), never in this repository. The list of reasons is in that file and in
`src/pages/contact.astro`: change both together.

## Licence

The website's text, photos and design: © Discreet Coffee, all rights reserved (see `LICENSE`).
The firmware and touchscreen code are GPL v3, in their own repositories.
