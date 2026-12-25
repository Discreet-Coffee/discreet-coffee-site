# Tests of the website

They run on a private copy of the built site (`server.mjs`), which behaves like Cloudflare and has the real contact form handler with a pretend postbox. Nothing is
ever sent from here, and nothing here touches the live site unless `SITE=` says so (then only read-only checks: never the contact form).

    npm run build                      in the folder above, first
    npm install                        here, once (and: npx playwright install)
    npx playwright test                everything: Chrome, Safari's engine and Firefox, on a computer, a phone and a tiny phone
    npx playwright test journeys -g "pull a shot" --project="safari phone"
    node look.mjs pull-a-shot out.png --phone --click .sim-start --wait 3000        a picture of a page, after doing something on it
