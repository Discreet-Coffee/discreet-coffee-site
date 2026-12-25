// What to make of a shot: the site's own advice (src/pages/read-your-shot.astro), for a shot that was just pulled.
export function verdict(s, aim = 36) {
  const t = Math.round(s.seconds), g = s.grams;
  if (s.stopped === 'person' && g < aim - 4) return { mark: 'short', title: `You stopped it at ${g.toFixed(0)} grams`, text: 'With a scale fitted, the machine stops at your weight by itself. Leave the switch on next time and watch.' };
  if (g < 2) return { mark: 'short', title: 'Nothing in the cup', text: 'No coffee came through. Check the basket and the tank.' };
  if (t < 20) return { mark: 'fast', title: `${t} seconds: that ran away`, text: 'The water found it too easy to get through. Go four or five notches finer.' };
  if (t < 25) return { mark: 'fast', title: `${t} seconds: a bit quick`, text: 'Try a notch or two finer. About 25 to 35 seconds is a common place to start.' };
  if (t <= 35) return { mark: 'good', title: `${t} seconds: right where you want it`, text: 'About 25 to 35 seconds is a common place to start. On a real one, now trust your taste more than the clock.' };
  if (t <= 45) return { mark: 'slow', title: `${t} seconds: a bit slow`, text: 'The coffee is holding the water back. Try a notch or two coarser.' };
  return { mark: 'slow', title: `${t} seconds: that took its time`, text: 'The grind is so fine that the water struggles. Go four or five notches coarser.' };
}
