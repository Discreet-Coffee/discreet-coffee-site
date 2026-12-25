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
  no "not tested yet" list on the site (25 December 2026).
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

| Stage | What | State |
|---|---|---|
| 0 | Way back, notes, tests, three visitors' walk through every page | way back done |
| 1 | **Pull a shot**: the machine, live, on a page of its own (`/pull-a-shot`), and "now break it" | building |
| 2 | **Today's bag**: a daily dial-in game with a result to share | |
| 3 | **Profile maker**: draw a pressure profile, run it on the pretend machine, save the file for the real one, share it by link | |
| 4 | **Build planner**: pick what you want, get the parts, the cost, the wiring and the steps for exactly that | |
| 5 | **The board in 3D**: turn it round, take it apart, see where every wire goes | |
| 6 | **What did it beep?**: hear every code, tap in what you heard | |
| 7 | The guides use the live machine: practise the first boot, flushing, the low water question, and so on | |
| 8 | Home page round the big idea; search and AI answers, speed, security, access | |

## Done

- 25 Dec: way back made and proved. The Install page no longer points to a list that isn't there (live).
- 25 Dec: the firmware and the touchscreen program run in a browser (`simulator/`, built into `public/sim/`): 147 KB and 234 KB squeezed.

## His answers and decisions

- 25 Dec: yes to "Pull a shot" with an unchanged copy of the firmware ("carry on with everything, just only change website code").
- Questions sent on 25 December and not answered yet: is the board still "a few weeks" away; may the site say how many people are on the
  Discord; are the guide prices still right. Until then: as they are, no number, yes.
