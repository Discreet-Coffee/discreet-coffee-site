# discreetcoffee.co.uk

The website for Discreet, the free ESP32 espresso machine controller.
Static site built with Astro, hosted on Cloudflare Pages. Pushing to `main` deploys it.

## Commands

- `npm install` once, then `npm run dev` for a local preview at http://localhost:4321
- `npm run build` must pass before any push (Cloudflare runs the same build)

## Where things are

- `src/data/site.ts`: the site name, description, every outside link (Discord, GitHub,
  firmware downloads: `versions` holds the two release numbers, and the links and file names on
  the pages follow from them, so change those when a new release is published),
  the release banner on the Install page, and the navigation. Change links here only.
- `src/data/beeps.ts`: the beep code table. Copied from `docs/beep_cheat_sheet.html` in
  Discreet-Coffee/Discreet_v2.0; keep the two in step.
- `src/pages/`: one file per page. The file name is the URL.
- `src/layouts/Base.astro`: the head (title, description, canonical, Open Graph, JSON-LD),
  header and footer used by every page.
- `src/styles/global.css`: all styles. Colours match the machine's touchscreen UI.
- `src/assets/`: screenshots (Astro resizes them and makes WebP versions at build time).
- `public/`: copied as is. `_redirects` holds the short links (`/discord`, `/github`).
- `public/video/`: the film at the top of the home page, one for computers and a smaller one for phones; `src/assets/film_poster.jpg`
  is its first picture. Made in the workspace (`tools/promo_video`). Give a new film a new file name, or visitors may see the old one.
  The install film is there too (`src/data/film.ts`, `src/components/InstallFilm.astro`): on the home page, Wire it in and Build videos. No file there may be over 25 MB: Cloudflare won't take it.
- `functions/api/contact.js`: the contact form handler (a Cloudflare Pages Function). It emails
  messages through Resend, using `RESEND_API_KEY` and `CONTACT_TO` set in Cloudflare (Settings >
  Variables and secrets). Never put the key or the owner's email address in the repo.

## The big build (December 2026)

Read `NOTES.md` first: the goal, the plan, what is done and what Skorch has decided. `WORDING.md` numbers every new sentence, so he can say "change 14".

- `simulator/` (README.md there): the machine's real firmware and the touchscreen's real program, built to run in a web page, with a pretend boiler, pump and
  coffee. It only reads the two firmware repositories. The built programs are in `public/sim/`, and `src/data/sim.json` says where. After a firmware release: build it again.
- `src/scripts/sim/`: what drives it on a page (machine, screen, sound, stage). `src/components/Simulator.astro`: the thing itself, one on a page.
- `src/components/LivePicture.astro`: use it for every picture of the touchscreen in a guide. Its `scene` is one of `src/scripts/sim/scenes.js`: the picture comes alive there when it's tapped.
- `src/scripts/install/`, `src/components/Installer.astro`: flashing the ESP32 and the touchscreen, filling the SD card and listening to the machine, from the Install, Flash the
  touchscreen and Bench test pages (Chrome and Edge). The files it writes are in `public/firmware/`. **At a release: change `versions` in site.ts, add it to `src/data/releases.ts` (the feed), run `node scripts/get-firmware.mjs`
  (it compares them with GitHub's fingerprints), build the simulator again, run the tests.** They write to a pretend ESP32 (`tests/fake-esp32.mjs`), byte for byte.
- `src/pages/plan.astro`, `src/scripts/plan.ts`, `src/scripts/build.ts`: the planner. `src/scripts/board/`, `src/data/board.ts`: the 3D board.
- `src/pages/wire-it-in.astro`, `src/scripts/wire/`, `src/data/wire.ts`: wiring it into the machine, in 3D. It shows mains wiring: any change to what goes where needs Skorch’s yes.
- `src/pages/make-the-cables.astro`, `src/data/cables.ts`, `src/scripts/cables/`: the cables builders make themselves, in 3D. Mains too: the same rule.
- `src/pages/pid-only.astro`, `src/data/pid.ts`, `src/components/SolderBoard.astro`: the temperature control on its own, with the same 3D drawings minus the other parts. Mains too: the same rule.
- `functions/{p,s,x,b}/`, `src/edge/`: links to a profile, a shot or a plan that show their own words and picture in a chat (Cloudflare Pages Functions, like the contact form).
- `src/scripts/shot/`: reads a shot log (Read your shot), and the coffee in it.
- `tests/` (README.md there): every page and every journey, in Chrome, Safari's engine and Firefox. Run them before every push.

## Rules

- Commits: a short subject saying what changed ("fix: ...", "feat: ...", "docs: ..."), and a body
  saying why for anything more than a text tweak. main deploys, and cannot be deleted or
  force-pushed on GitHub (ruleset, 2026-12-21).
- Content must match the firmware and screen repositories (Discreet_v2.0, Screen_Discreet).
  Do not invent features, part numbers or specifications. If unsure, ask.
- Every page needs a unique `title` and a `description` (about 150 to 160 characters) for SEO.
- Keep the writing plain, British English, short sentences.
- The owner prefers targeted edits over rewrites, and to talk a design through before building it.
- Discreet is a **framework**, not a kit (Skorch, 2026-12-22). Developed on a Gaggia Classic Pro, but never say
  which machines will or won't work, and no compatibility table. No step-by-step build guide: the YouTube videos are it.
  One exception, asked for by him (2026-12-26): `wire-it-in.astro`, which plugs come off in his own machine and what they go on.
  `other-machines.astro` (Skorch, 2026-12-24) shows it in other machines: only ones somebody has really fitted, a photo with what is
  where, and no promise for that model.
- No mains voltage, Hz or countries anywhere on the site (Skorch, 2026-12-24): getting the right mains to 12 V LED driver is up to the
  builder. The low voltages (3.3 V, 5 V, 12 V) and the mains safety warnings stay.
- The PCB files stay on the Discord on purpose: say so, never put them here.
- **No boxes with a coloured stripe or a pastel background, and no pastel pills** (Skorch, 2026-12-26: "everyone knows that that's what Claude uses").
  Something to know or to watch out for is a `<Note lead="…">` (`src/components/Note.astro`): a line, the point in large letters, the rest next to it. `tone="live"`
  for what can hurt somebody: the line is a wire with the power on. `tests/notes.spec.mjs` looks for the old kind on every page.
- **No advice on finding out which mains wire is which** (Skorch, 2026-12-26: "because then we can be liable for issues"). Say: ask on the Discord or do your own research.
- **Never call Discreet open source** (Skorch, 2026-12-23). From 2.4.0 the code is non-commercial (PolyForm Noncommercial): free
  to use, change and share for your own machine, not to sell or use in a business without asking. Say "free".
- The site stands on its own: never copy another project's wording, layout or pictures, and never name one.
- Features not in the public release carry a "Next release" tag (`grep -rn "Next release\|next release\|next: true" src`).
  At a release, take the tags off. All the steps of a release: README.md.
- Navigation: Why, Features, Build (in build order), User guide, Help. `wiki.astro` lists every guide in the same order.
