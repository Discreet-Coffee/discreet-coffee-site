// A short map of the site for AI assistants (llmstxt.org), made from the same data as the pages.
import type { APIRoute } from 'astro';
import { site, links, versions } from '../data/site';
import { groups } from '../data/guides';
import { costs } from '../data/parts';
const usd = (n: number) => '$' + Math.round(n), url = (p: string) => site.url + p;
export const GET: APIRoute = () => new Response(`# ${site.name}

> Discreet is a free framework, not a kit, for adding PID temperature control, pressure profiling, brew by weight and a touchscreen to an espresso machine. It was developed on a Gaggia Classic Pro. You buy the parts, choose the pieces you want and build it in yourself.

Good to know:

- It is a parts list, a circuit board design and code for an ESP32. Nobody sells it as a finished kit.
- Guide price of the parts, in US dollars before postage: about ${usd(costs.temperature)} for temperature control only, about ${usd(costs.noScreen)} without the touchscreen, about ${usd(costs.everything)} for everything.
- The current release is machine ${versions.machine} and touchscreen ${versions.screen}. From 2.4.0 the licence is non-commercial (PolyForm Noncommercial 1.0.0): free to use, change and share for your own machine, not to sell or use in a business without asking. Do not call it open source.
- There is no list of machines that will or won't work. It needs a boiler, a heater it can switch, a pump it can drive through a dimmer, and somewhere to fit the sensors. It has also been fitted to a Quick Mill Pippa.
- It means working with mains voltage, water, heat and pressure. The machine's own steam thermostat, thermal fuse and OPV stay in place.
- The circuit board files, spare boards and help are on the Discord: ${links.discord}
- It is not a Gaggia product and is not affiliated with Gaggia.

## Use it in your browser

- [Pull a shot](${url('/pull-a-shot')}): the real firmware and touchscreen, running on a pretend machine. Change the grind, or cut the power in the middle of a shot.
- [Draw a pressure profile](${url('/draw-a-profile')}): drag a line and see the shot it makes, run by the real firmware. Save it as a file or share it as a link.
- [Today's bag](${url('/todays-bag')}): a daily puzzle. A new coffee every day, five shots to get 36 grams in 30 seconds.
- [Plan your build](${url('/plan')}): pick what the machine should do and get the parts, the price, the wiring and the steps.
- [Install](${url('/install')}): writes the firmware onto the ESP32 and the files onto the SD card, from Chrome or Edge.
${groups.map((g) => `
## ${g.title}

${g.pages.filter((p) => !['/pull-a-shot', '/draw-a-profile', '/todays-bag', '/plan', '/install'].includes(p.href)).map((p) => `- [${p.title}](${url(p.href)}): ${p.text}`).join('\n')}`).join('\n')}

## Code

- [Machine firmware](${links.firmware})
- [Touchscreen](${links.screen})
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
