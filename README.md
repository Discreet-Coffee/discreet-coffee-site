# discreet-coffee-site

The website at [discreetcoffee.co.uk](https://discreetcoffee.co.uk) for
[Discreet](https://github.com/Discreet-Coffee/Discreet_v2.0), a free ESP32 framework for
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

**Put a new release on the site.** In this order:

1. Publish the two GitHub Releases first, or the download links lead nowhere.
2. `src/data/site.ts`: the two numbers in `versions`, and the `status` banner under them. The links, the file names and the version in the user guide follow.
3. `src/data/releases.ts`: a line at the top, for the feed. And the page `src/pages/whats-new.astro`.
4. `node scripts/get-firmware.mjs` fetches the files that the Install page writes, and compares them with GitHub's fingerprints.
5. Build the pretend machine again from the released code (`simulator/README.md`), then `node simulator/tests/scenes.mjs` (do the live pictures still find
   their buttons?) `node simulator/art/asked.mjs` (the shots on the features and the pressure profiles page) and `node simulator/art/drips.mjs` (brew by weight).
6. Take off the "Next release" tags (`grep -rn "next: true" src`), and look for anything the release changes in the guides.
7. Build, run the tests (`tests/README.md`), push.

**Add a page.** Copy a short page such as `src/pages/faq.astro` to a new name. Give it its own
`title` and a `description` of about 150 to 160 characters (search engines show it). Add it to the
navigation in `src/data/site.ts` if it should be in the menu, and to `src/data/guides.ts` (the
Guides page and `/llms.txt` are made from it). The search finds it by itself.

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
The firmware and touchscreen code have their own licence, in their own repositories: PolyForm
Noncommercial from versions 2.4.0 and 1.5.0, GPL v3 before that.
