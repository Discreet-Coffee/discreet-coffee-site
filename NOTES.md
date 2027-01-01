# Notes: the big build of December 2026

Read this first when Skorch says "carry on". It holds the goal, the plan, what is done, what is next, and what he has decided.
Keep it up to date after every stage. (How the site is organised: CLAUDE.md. How to do things: README.md.)

## The goal

Skorch, 25 December 2026: "Take this website as far as you can. I want the best website of its kind, with things on it that people use,
remember and tell their friends about." And: "Only change website code. Spread your wings. Make the website something amazing."

**More of what:** people who build one, and people who join the Discord. (Assumed; asked, not answered.)
**For whom:** home espresso people with an affordable machine who like making things. (Assumed.)

## The big idea: try the real thing before you build it

Only Discreet can do this: its real firmware and its real touchscreen program run inside a web page, with a pretend boiler, pump, coffee,
tank and scale fitted to Skorch's own logged shots. So a visitor can pull a shot, turn the grinder, leave the blind basket in, and see
exactly what the machine would do. Everything else on the site hangs on that.

## Rules that stand

- **Only this repository changes.** The machine's and the touchscreen's code (Discreet_v2.0, Screen_Discreet) is read and copied, never edited.
- His earlier rules are in CLAUDE.md: a framework, not a kit; no list of machines; board files stay on the Discord; no mains voltage,
  Hz or countries; free, never "open source"; nothing copied from others and no other project named; no cards with icon badges;
  no "not tested yet" list on the site (25 December 2026); no boxes with a coloured stripe or a pastel background; no advice on finding
  out which mains wire is which (both 26 December 2026).
- Must stay: the name, logo, colours, headline and mission.
- Ask first only for: money, a price, legal terms, logo or colours, deleting a page or data, emailing anyone, sending details to a company.
- Every existing address keeps working. Nothing with a monthly cost. Never submit a form on the live site.
- Facts come from the site itself, his repositories and what he says. No made-up reviews, numbers, people or stories.
- Plain British English, short sentences, no hype. New wording goes in WORDING.md with a number, so he can say "change 14".
- Tell him one short line each time something goes live. He reads on his phone.

## The way back

Tag `before-the-big-build` (d49553c) is the site exactly as it was. In his workspace, `tools/site_backup_2026-12-25/` holds a copy of every
file of the live site, the repository, the domain's public settings, and `prove.sh`, which rebuilds the site from the backup and compares it
with the live copy: 232 of 232 files identical on 25 December. Undo one change: `git revert <commit>` and push (proved the same day).
Not in the code, and not touched: the Cloudflare Pages settings (README.md) and its secrets for the contact form.

## The plan

The order changed on 25 December, after walking through every page as three first-time visitors: what helps somebody build one comes first.

| Stage | What | State |
|---|---|---|
| 0 | Way back, notes, tests, three visitors' walk through every page, the list of facts | done |
| 1 | **Pull a shot** (`/pull-a-shot`, and on the home page): the machine, live, and "now break it" | live 25 Dec |
| 2 | **Plan your build** (`/plan`): pick what you want, get the parts, the price, the wiring and the steps, and try that build. **The board in 3D** on the wiring page | live 25 Dec |
| 3 | **Install from our own page**: flash the ESP32 and the touchscreen, and write the SD card, with one button each (`/install`, `/screen-install`); the bench test page listens to the machine | live 25 Dec |
| 4 | **Profile maker**: draw a pressure profile, run it on the pretend machine, save the file for the real one, share it by link (`/draw-a-profile`) | live 25 Dec |
| 5 | Today's bag, a daily game about finding the grind | **taken off again on 26 Dec: Skorch asked.** Only put it back if he does (it's in commit 23c14b8). Its address goes to `/pull-a-shot` |
| 6 | The guides use the live machine: `/pull-a-shot?practise=install`, `flush`, `water`, `steam`; `?break=tank` and so on from the codes page. A button for every code, and the beeps to hear | live 25 Dec |
| 7 | Home page round the big idea, `llms.txt`, breadcrumbs, security rules (`scripts/security.mjs`), accessibility checked by axe on every page | live 25 Dec |
| 8 | **Read one of yours** (`/read-your-shot`): drop a shot log from the machine's SD card, see it drawn and explained, compare a few, send a link (`src/scripts/shot/`); and draw a profile for the coffee in that very shot (`coffee.js`) | live 25 Dec |
| 9 | **Links that show what they are**: a shared profile (`/p/…`), shot (`/s/…`), pretend shot (`/x/…`) or plan (`/b/…`) gets its own words and its own picture in a chat (`src/edge/`, `functions/`) | live 25 Dec |
| 10 | **The pictures work**: every picture of the touchscreen in the guides comes alive when it's tapped, on that very page; on a phone it fills the screen on its side. The touchscreen page is one big live screen | live 25 Dec |
| 11 | **The features page**: ask for a shot (a shape and a weight, pulled by the real firmware), see it pour, what happens when something goes wrong, and the old list folded up | live 25 Dec |
| 12 | **Search**: every heading, question and code of the site, from the magnifying glass in the header or the / key. Every question has its own address, to link to on the Discord | live 25 Dec |
| 13 | The plan and the wiring on paper, a feed of new versions (`src/data/releases.ts`), and the 3D board no longer cut off at the edge | live 25 Dec |
| 14 | **Ask the firmware**: every request of the web API can be tried on `/developers` (`src/components/ApiTry.astro`, `src/scripts/api.ts`). The Guides page is a list instead of 24 cards | live 25 Dec |
| 15 | **Dial in your own bag** (`/dial-in`): from somebody's own shots, the next setting for their grinder. Any machine. `src/scripts/dial/` | live 25 Dec |
| 16 | The seven profiles shown with the shot each makes; the same profile gives everybody the same shot; no page jumps any more when its scripts arrive | live 25 Dec |
| 17 | **Brew by weight** (`/brew-by-weight`): which way to weigh, and what weight offset does, to slide (`src/components/LastDrips.astro`, `simulator/art/drips.mjs`) | live 25 Dec |
| 18 | The dial-in helper on the home page, the codes on two sheets of paper, every page checked on tablets and wide screens | live 25 Dec |
| 19 | **Wire it into the machine** (`/wire-it-in`), asked for by Skorch on 26 Dec: his machine in 3D with its top off, and every plug on its way from where it was to where it goes | live 26 Dec, after he had looked at it ("it looks really good") |
| 22 | The install film on the home page, on Wire it in and first on Build videos | live 26 Dec |
| 21 | Wire it in, the other sections: the temperature sensor, the tee and the pressure sensor, the relay, the scale and the touchscreen, with a row of chapters | live 26 Dec |
| 23 | Machine 2.4.6 and touchscreen 1.5.4 on the site: the pretend machine has a boiler that steams (`simulator/machine/boiler.h`, fitted to his own steaming) and a steam valve, a live picture of the steaming screen, practising steam from start to end | live 27 Dec |
| 20 | No more boxes: what to know and what to watch out for is large type and a line, on every page. For mains the line is a wire that switches on | live 26 Dec |

## Done, and how it is built

- 25 Dec: way back made and proved. The Install page no longer points to a list that isn't there.
- **Pull a shot**: `simulator/README.md`. `src/components/Simulator.astro`, `src/scripts/sim/`, `src/pages/pull-a-shot.astro`.
- **Plan your build**: `src/pages/plan.astro`, `src/scripts/plan.ts` (the page), `src/scripts/build.ts` (what needs what, the words in the address, the pretend machine
  with only those pieces: `/pull-a-shot?build=pressure,scale`). Which part belongs to which wish: `need` in `src/data/parts.ts`.
- **The live board**: `src/scripts/board/` (`parts.js` and `shapes.js` are the release film's models, `board.js` is the camera, the light, the hands and the wires), its facts in
  `src/data/board.ts` (a test compares its pins with the firmware's `pins.h`), its still pictures from `simulator/art/board.mjs`. It is version 2 of the board.

- **Installing**: CLAUDE.md says where. Tried on a pretend ESP32 that speaks the chip's own protocol, **not yet on a real one**: Skorch, plug one in and press the button (a spare
  ESP32 will do; it forgets whatever was on it). The way by hand is still under every button.

- **Drawing a profile**: `src/scripts/profile/` (`model.js` the profile, its link and its words; `run.js` a whole shot in about 10 ms on the real firmware; `pad.js` the drawing;
  `page.ts` the rest). The templates are the machine's own (a test compares them with its `app.js`). The machine's web page has no way to load a profile file: only the SD card
  or its API. Something for a later firmware.

- `src/components/MachinePicture.astro` and `src/scripts/sim/picture.js`: the machine's drawing, used by the simulator.

- **Practising**: `src/scripts/sim/practise.js`. The new install test runs from start to end on the pretend machine.
- A page whose own script doesn't arrive loads itself again once (Base.astro): for a few seconds after a push, a new page can be there before its files are. So wait 20 seconds
  after a push before testing the live site.

- **Reading a shot log**: `src/scripts/shot/` (`log.js` reads the file and says what it shows, by the rules of the page it's on; `coffee.js` works out the coffee: how easily it lets
  water through, how that changes as it pours, how long it takes to get wet; `page.ts` the rest). With the coffee read off each of Skorch's sixteen logs, the pretend machine pulls
  every one of those shots again to within a second (a test does it, on his computer only: the logs aren't in here).
- The shot is offered ("See the shot") once the firmware itself says it's over. Until 25 December, 17:45, the offer was lost if somebody took more than 2.5 seconds to turn the brew
  switch off. Only one test in forty showed it, because tests are quick: when a test fails once and passes the next time, find out why before pushing.

- **Links that show what they are**: everything is in the address, nothing is kept. `functions/p|s|x|b/[[path]].js` call `src/edge/share.js`, which reads the address with the same code
  as the page, writes the words a chat app shows, and draws the picture (`paint.js`: a small painter, 800 x 420, a few ms; `letters.js`: Open Sans's outlines, made by
  `scripts/letters.mjs`). Cloudflare runs functions for nothing up to 100,000 a day, and only these addresses and the contact form use them: the pages themselves don't.
  Somebody who opens such a link goes straight on to the page. The old links (`/draw-a-profile#…`, `/read-your-shot#shot=…`, `/plan#…`) keep working.

- **Live pictures**: `src/components/LivePicture.astro` (a picture and its scene), `src/scripts/sim/scenes.js` (what somebody did to get there: press this, turn the switch on, wait),
  `src/scripts/sim/live.js` (plays the scene behind the picture in a fraction of a second, then shows it). Buttons are found by their words (`scr_find` in
  `simulator/screen/screen_web.cpp`), so a new version of the touchscreen that moves a button still works, and one that renames it fails the test (`node simulator/tests/scenes.mjs`).

- **Search**: `scripts/find.mjs` reads the finished pages after every build, gives every heading and question an id, and writes `dist/find.json`; `src/scripts/find.ts` is the box. New pages are in
  it by themselves. Words that mean the same: `SAME` in find.ts. What people type and what they should get: the table in `tests/find.spec.mjs`.
- **The features page**: `src/components/AskForAShot.astro`, `src/scripts/ask.ts`; the shot that stands there at first is `src/data/asked.json` (`node simulator/art/asked.mjs` after a new firmware).

- **Dial in your own bag**: `src/scripts/dial/dial.js` is the sum (two shots give how much a step does; half of a shot's time goes with its weight, checked on his sixteen logs),
  `page.ts` the page. A test lets it dial in 200 pretend coffees by itself (`tests/coffees.mjs`). The page says "about three in four by the third shot": the test holds it to 72 percent or more.
- Sharing pictures: `node tests/og.mjs` (the words, a picture, and `--card` if all of the picture has to be seen). Every tool has its own in `public/og-*.jpg`.

**The install film** (stage 22). 2 minutes 10: the bare machine, the circuit board going together, the 13 steps of the wiring, the lid back on, and the touchscreen coming on. Made in the workspace
(`tools/promo_video/install`) out of this site's own wiring scene, for Skorch to post. He asked for it on the site too ("can you put it all live"). `src/data/film.ts` has the names of the files and what is in it,
`src/components/InstallFilm.astro` shows it: only the still (`src/assets/install_film.jpg`) loads with the page, the film comes when somebody presses play, with its sound. Phones get the 720p file, which is the
same one he puts on Discord. The end of it speeds up the warm-up, and the pages say so. A change to the wiring scene doesn't change the film: that has to be drawn again.

**The other sections** (stage 21, all asked for on 26 Dec): the temperature sensor (`sensor`, `forks`), the tee and the pressure sensor (`tee`, `gauge`), the pressure release relay (`valve`), the plugs (`plugs`), the scale
(`scale`) and the touchscreen (`screen`). The steps go by name (ORDER in `story.js`), so a new one is: a name there, a view in `scene.js`, the words in `src/data/wire.ts`, new stills, and its line in `tests/wire.spec.mjs`.
From him: thermal paste out of a syringe into the hole, before the sensor goes in; the hose from the pump to the boiler is cut, tee, another bit of hose, sensor; one wire off the 3-way valve through the relay, normally closed. The touchscreen gets its 5 V through the 2-pin socket on its back (his words
and three photos of the plug). There are two such sockets: POWER (GND, 5V) and one with only − and +, which is for a 3.7 V battery. The maker's page calls POWER an output; the circuit diagram (J9) shows it on the same
5 V line as the USB port, with nothing in between, so it works as an input. Which one it isn't is only in the words: the name on the battery socket in the picture had to go (him, 26 Dec). Not from him, but drawn like his other leads because he has none for it: what is on the ends of the relay's leads (a prong on COM, a spade on
NC, purple). The parts are drawn from the photos in the parts list; the cup is just a cup.
Wires that lie still aren't worked out again (`way` in scene.js), or a phone couldn't keep up with 45 of them.

**Notes** (stage 20). `src/components/Note.astro`, the styles under "Something to know" in global.css. Three weights: a hairline and black type; red type for what can break something; a glowing
wire for what can hurt somebody (one a page, two at most, or it stops meaning anything). The wire is lit without scripts and when less movement is asked for. A few in a row go in `<div class="notes">`.

**Wire it into the machine** (stage 19). `src/scripts/wire/`: `machine.js` is his machine (outside from the film's model, inside from Gaggia's service manual for the 2019 machine: brew
thermostat on the left of the boiler, steam thermostat on top at the back, pump upright behind the boiler with its prongs to the rear, switch prongs to the back), `parts.js` the SSR, the LED
driver, the connectors, the wires and the mat from his photos, `story.js` who goes where and when (one time line, T: 1 is the open machine, then a whole number for each step), `scene.js` draws
it, `mount.js` is the page's side. The words are `src/data/wire.ts`, in the same order as the story. `tests/wire.spec.mjs` checks that every plug ends up on what the words say, and that nothing
moves in somebody else's step. The still pictures (for no scripts, no 3D and paper): `node simulator/art/wire.mjs <three.js> <ffmpeg>`, again after every change to the drawing.
The machine's own wires have the colours of Gaggia's drawing, but the page doesn't say which one is the live, or how to find out: it can be either, and
Skorch wants no advice on it (26 December). That the steam switch goes round the brew thermostat, and so round the SSR, is the same in all three of Gaggia's drawings.

**Make the cables** (31 December). `src/data/cables.ts` is the words, `src/scripts/cables/` the drawing: `tools.js` the crimper, stripper, iron and so on, `scene.js` who does what when (T: 0 is the
bench, then a whole number for each step), `mount.js` the page's side. The connectors and the SSR come from `src/scripts/wire/parts.js`. The still pictures `src/assets/cables/step-*.webp` are
taken from the live drawing at 900 x 640: take them again after a change to it. `src/styles/steps.css` is shared with Wire it in. Test: `tests/cables.spec.mjs`.

**PID only** (1 January 2027). `src/pages/pid-only.astro`, its words in `src/data/pid.ts`. The live drawings are the full ones with the other parts taken out: `BUILDS` in `src/scripts/wire/story.js` and in
`src/scripts/cables/scene.js` say which steps and what isn't there, and `<WireIn build="pid" />` asks for it. The board is `SolderBoard.astro`. After a change to a drawing take the stills again: `node tests/pid-stills.mjs`
(from `tests/`), 900 x 640 WebP in `src/assets/pid/`. Which parts: `need: 'base'` in `parts.ts`. Test: `tests/pid.spec.mjs`.

## His answers and decisions

- 25 Dec: yes to "Pull a shot" with an unchanged copy of the firmware ("carry on with everything, just only change website code").
- 25 Dec, evening: yes to a sentence on the privacy page about Cloudflare's visitor counter.
- 26 Dec: asked for the wiring inside the machine as something to watch and go through, with his photos and how each plug goes. That page is the one exception to "no step-by-step guide".
- 26 Dec: no more striped boxes anywhere ("extremely obvious this website was built by Claude"): something basic but very elegant instead, as Apple or Google would. And no advice on which wire is the live.
- Questions sent on 25 December and not answered yet: is the board still "a few weeks" away; may the site say how many people are on the
  Discord; are the guide prices still right. Until then: as they are, no number, yes.

## What's left, and what it needs

Everything that could be done without Skorch is done (25 December 2026, 21:20: 1,216 tests, none failing). The rest needs something from him:

- **A real ESP32 on the Install page.** It has only met a pretend one. So has the SD card button: a pretend card.
- **A page about PID.** It needs real readings: ten minutes at 90 °C with two shots in between. The pretend boiler is a simple one, so it can't show how steady a real one is.
- **People.** Photos and words of others who have built one, how long it took them, and a line about who makes it.
- **The version 2 board**: a date instead of "a few weeks". Whether the site may say how many people are on the Discord.
- **Google Search Console**: to see what people search for, and to send it the new pages.
- For the firmware one day: a "load a profile file" button on the machine's own web page.
