# Tests of the website

They run on a private copy of the built site (`server.mjs`), which behaves like Cloudflare and has the real contact form handler with a pretend postbox. Nothing is
ever sent from here, and nothing here touches the live site unless `SITE=` says so (then only read-only checks: never the contact form).

    npm run build                      in the folder above, first
    npm install                        here, once (and: npx playwright install)
    npx playwright test                everything: Chrome, Safari's engine and Firefox, on a computer, a phone and a tiny phone
    npx playwright test journeys -g "pull a shot" --project="safari phone"
    node look.mjs pull-a-shot out.png --phone --click .sim-start --wait 3000        a picture of a page, after doing something on it

Everything together takes longer than ten minutes, so run it in parts: `journeys share shot draw plan pages`, then `live find features dial developers access safe links bag practise install weight notes wire film`.
`WORKERS=5` is about right for a PC with 16 GB. The private copy reads the pages afresh after every build, but not `functions/` and `src/edge/`: start `server.mjs` again after changing those.

**A test that fails once and passes the next time is telling you something.** On 25 December 2026 one that failed once in forty turned out to be a button that most
real visitors never got to see. Run it many times (`--repeat-each=20`) and find out why before pushing.

On the live site: `SITE=https://discreetcoffee.co.uk npx playwright test pages safe share ...`, 25 seconds after the new version shows (a page can be there before its files). Never `journeys -g "getting in touch"`:
that would send a real message.
