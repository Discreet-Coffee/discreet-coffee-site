// Gets the pictures of the touchscreen ready to come alive. The programs (about 420 KB) are only fetched when somebody reaches for one.
const programs = () => import('./live.js');
for (const f of document.querySelectorAll<HTMLElement>('figure.live')) {
  const go = f.querySelector<HTMLElement>('.live-go')!; f.classList.add('ready'); for (const k of ['pointerenter', 'pointerdown', 'focus']) go.addEventListener(k, () => { programs().then((l) => l.fetchBoth()); }, { once: true });
  go.addEventListener('click', async () => { f.classList.add('busy'); (await programs()).wake(f, f.dataset.scene, { stay: 'tour' in f.dataset }); });
}
// the tour on /touchscreen: a list of places, and one screen that goes there
const tour = document.querySelector<HTMLElement>('.tour'), figure = tour?.querySelector<HTMLElement>('figure.live');
if (tour && figure) { const places = [...tour.querySelectorAll<HTMLElement>('[data-go]')]; for (const b of places) b.addEventListener('click', async () => { for (const x of places) x === b ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'); figure.dataset.scene = b.dataset.go!; (await programs()).wake(figure, b.dataset.go!, { stay: true, open: false }); }); }
