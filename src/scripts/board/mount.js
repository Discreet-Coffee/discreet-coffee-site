// Puts the live board in a Board3D.astro box, when somebody comes near it. Until then, and where it can't run, its picture is there.
import art from '../../assets/board/artwork.webp';
import { wires, labels } from '../../data/board';
/** ready(board) once it is there; view: { round, tip } it starts at, aside: how far to the right; labelled: with names on it; without: sockets it doesn't have */
export function mountBoard(box, { ready, onPick, view = {}, labelled = false, without } = {}) {
  let begun = false;
  const start = async () => {
    if (begun) return; begun = true;
    try { const { Board } = await import('./board.js'), b = await Board.on(box, { art: art.src ?? art, wires, labels: labelled ? labels : [], onPick, view, without }); box.classList.add('live'); window.discreetBoard = b; ready?.(b); } catch (e) { console.warn('The live board could not start:', e); box.classList.add('flat'); }
  };
  if (navigator.connection?.saveData) { box.addEventListener('pointerdown', start, { once: true }); return start; }
  new IntersectionObserver(([x], o) => { if (x.isIntersecting) { o.disconnect(); start(); } }, { rootMargin: '200px' }).observe(box); return start;
}
