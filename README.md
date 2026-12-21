# discreet-coffee-site

The website at [discreetcoffee.co.uk](https://discreetcoffee.co.uk) for
[Discreet](https://github.com/Discreet-Coffee/Discreet_v2.0), the open-source ESP32 espresso
controller for the Gaggia Classic.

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

## Licence

The website's text, photos and design: © Discreet Coffee, all rights reserved (see `LICENSE`).
The firmware and touchscreen code are GPL v3, in their own repositories.
