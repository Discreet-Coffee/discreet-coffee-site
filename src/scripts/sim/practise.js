// Practising on the pretend machine what a guide describes: /pull-a-shot?practise=install, flush, water or steam. It sets the machine up, watches what the
// firmware says, and says what to do next. The tests, the questions and the numbers are the firmware's own.
const say = (text, more = {}) => ({ text, ...more });
export const PLANS = {
  install: { title: 'the new install test', guide: '/first-boot', back: 'Back to the first boot guide', basket: 'blind', o: { settings: { profile: 'Maintenance' }, boiler: 21 }, look(m) {
    const t = m.get('/api/installtest'), start = () => m.post('/api/installtest', { action: 'start' }); switch (t.phase) {
      case 'idle': return say('A new machine: cold, full of water, with a blind basket locked in. Open Settings, then Advanced, then NEW INSTALL, and tap START.', { button: 'Start it for me', then: start });
      case 'armed': return say('Now turn the brew switch on, within 10 seconds, and leave it on.');
      case 'climb': case 'hold': return say(`${t.message}. At each one the pump rests for 2 seconds, and the pressure has to stay put.`, { speed: 1.6 });
      case 'release': case 'reopen': return say('It lets the pressure go. On a real one, listen for the click.');
      case 'switchOff': return say('The pressure is done. Turn the brew switch off.');
      case 'heat': return say(`${t.message.replace(' C', ' °C')}. Speeded up here: on a real machine it takes a few minutes. Stay with it.`, { speed: 14 });
      case 'passed': return say('All tests passed. On your own machine, take the blind basket out now, then tap SWITCH TO CLASSIC.', { end: true });
      default: return say(t.message || 'It stopped. Tap START to try again.', { button: 'Start it again', then: start });
    } } },
  flush: { title: 'flushing', guide: '/user-guide#clean', back: 'Back to the user guide', basket: 'none', o: { boiler: 90 }, look(m, s, mem) {
    if (s.flushMode && m.brewing) { mem.ran = true; return say('The switch now simply runs the pump. No weighing, no profile and no 90 second limit, so stay with it. Turn it off when you’ve had enough.'); } if (s.flushMode) return say(mem.ran ? 'Tap STOP FLUSH MODE when you’re done.' : 'FLUSH MODE is on. Now turn the brew switch on. The portafilter is out.'); return mem.ran ? say('Done. The next shot is a normal one again.', { end: true }) : say('Tap FLUSH on the Brew page, and wait until it says FLUSH MODE ON.'); } },
  water: { title: 'the low water warning', guide: '/user-guide#tank', back: 'Back to the user guide', o: { boiler: 90, tank: 420, files: { 'tank.json': '{"countedG":1900,"rate":1,"offsetG":0,"table":0}' } }, look(m, s, mem) {
    if (s.tank.ask) { mem.asked = true; return say('The pump waits, and it asks. Look at the tank, then tap CONTINUE WITH SHOT or CANCEL SHOT.'); } if (mem.asked && m.brewing && ['hold', 'preinfusion', 'bloom', 'extraction', 'weightReached'].includes(s.shotState)) return say('You told it to carry on, so it pulls the shot. Turn the switch off when it’s done.'); if (mem.asked && !m.brewing) return say('That’s all there is to it. When you fill the tank, tap TANK REFILLED on the Brew page.', { end: true }); return mem.asked ? say('Cancelled. Turn the brew switch off.') : say('It has counted the water it pumped, and little is left. Turn the brew switch on and see what it does.'); } },
  steam: { title: 'steam', guide: '/user-guide#steam', back: 'Back to the user guide', o: { boiler: 90 }, look(m, s, mem) {
    if (s.steaming && s.temperatureC < s.targetTempC - 1.5) return say(`Heating to ${s.targetTempC} °C for steam: ${s.temperatureC.toFixed(0)} now. Speeded up here.`, { speed: 6 }); if (s.steaming) { mem.hot = true; return say('One short beep: it’s ready for steam. Tap BREW when you’ve finished.'); } if (mem.hot) return s.temperatureC > s.targetTempC + 4 ? say('Now it’s far too hot for coffee. Run some water through: tap FLUSH, then the brew switch.') : say('Cool enough for coffee again.', { end: true }); return say('Tap STEAM on the Brew page.'); } },
};
export async function practise(stage, id, leave) {
  const plan = PLANS[id], mem = {}; stage.telling = true; stage.setup = { settings: plan.o.settings || {}, world: 'basket=' + (plan.basket || 'coffee') }; stage.root.classList.add('brewed'); await stage.fresh(plan.o); stage.e.basket.value = plan.basket || 'coffee'; stage.telling = true; let last = '';
  stage.hooks = [(s) => { if (!stage.machine) return; const x = plan.look(stage.machine, s, mem); stage.speed = x.speed || 1; if (x.text === last) return; last = x.text; if (x.end) stage.say(x.text, plan.back, () => { location.href = plan.guide; }); else stage.say(x.text, x.button, x.then); }]; stage.root.addEventListener('fullmachine', () => { stage.hooks = []; leave?.(); }, { once: true });
}
