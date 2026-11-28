/**
 * Post-render touches for a Mermaid SVG (client only). Visual only: the diagram source, the
 * fallback and the error handling in MermaidDiagram are unchanged.
 */

const LANE = /flagsmith/i;
const EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)';

/** Highlights the Flagsmith participant (sequence) or node (flowchart) in the accent colour. */
export function highlightLane(svg: SVGSVGElement): void {
  const names = new Set<string>();
  svg.querySelectorAll('text.actor').forEach((t) => {
    if (!LANE.test(t.textContent ?? '')) return;
    t.classList.add('rh-lane-text');
    const name = t.parentElement?.querySelector('rect[name]')?.getAttribute('name');
    if (name) names.add(name);
  });
  names.forEach((name) => {
    const n = CSS.escape(name);
    svg.querySelectorAll(`rect.actor[name="${n}"]`).forEach((r) => r.classList.add('rh-lane-rect'));
    svg.querySelectorAll(`line.actor-line[name="${n}"]`).forEach((l) => l.classList.add('rh-lane-line'));
  });
  svg.querySelectorAll('g.node').forEach((g) => {
    if (LANE.test(g.textContent ?? '')) g.classList.add('rh-lane-node');
  });
}

/** Sequence-diagram steps in order: each message label with its arrow and step number. */
function sequenceSteps(svg: SVGSVGElement): Element[][] {
  const steps: Element[][] = [];
  let current: Element[] | null = null;
  svg.querySelectorAll('.messageText, .messageLine0, .messageLine1, .sequenceNumber').forEach((el) => {
    if (el.classList.contains('messageText')) {
      current = [el];
      steps.push(current);
    } else if (current) {
      current.push(el);
    }
  });
  return steps;
}

/**
 * Hides the steps, then draws them in one by one the first time the diagram scrolls into view.
 * Solid arrows draw along their length; dotted ones (whose dash pattern must survive) fade in.
 * Returns a cleanup. Does nothing for prefers-reduced-motion or non-sequence diagrams.
 */
export function drawStepsOnScroll(svg: SVGSVGElement, trigger: Element): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const steps = sequenceSteps(svg);
  if (steps.length === 0) return () => {};

  const els = steps.flat() as (SVGElement & Partial<SVGGeometryElement>)[];
  // Chrome paints markers (arrowheads, step-number circles) even at opacity 0, so drop them while hidden.
  const hide = (el: SVGElement) => {
    el.style.opacity = '0';
    el.style.setProperty('marker-start', 'none');
    el.style.setProperty('marker-end', 'none');
  };
  const showMarkers = (el: SVGElement) => {
    el.style.removeProperty('marker-start');
    el.style.removeProperty('marker-end');
  };
  els.forEach(hide);
  const running: Animation[] = [];

  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      io.disconnect();
      steps.forEach((group, i) => {
        const delay = 120 + i * 170;
        for (const el of group as (SVGElement & Partial<SVGGeometryElement>)[]) {
          let anim: Animation;
          setTimeout(() => showMarkers(el), delay + 60);
          if (el.classList.contains('messageLine0') && typeof el.getTotalLength === 'function') {
            const len = el.getTotalLength();
            el.style.strokeDasharray = `${len}`;
            anim = el.animate(
              [
                { strokeDashoffset: len, opacity: 0 },
                { opacity: 1, offset: 0.15 },
                { strokeDashoffset: 0, opacity: 1 },
              ],
              { duration: 480, delay, easing: EASE, fill: 'forwards' },
            );
            anim.finished.then(() => (el.style.strokeDasharray = '')).catch(() => {});
          } else {
            const isLabel = el.classList.contains('messageText');
            anim = el.animate(
              [
                { opacity: 0, transform: isLabel ? 'translateY(4px)' : 'none' },
                { opacity: 1, transform: 'none' },
              ],
              { duration: 360, delay: isLabel ? delay + 140 : delay, easing: EASE, fill: 'forwards' },
            );
          }
          anim.finished.then(() => (el.style.opacity = '1')).catch(() => {});
          running.push(anim);
        }
      });
    },
    { threshold: 0.15 },
  );
  io.observe(trigger);

  return () => {
    io.disconnect();
    running.forEach((a) => a.cancel());
    els.forEach((el) => {
      el.style.opacity = '';
      showMarkers(el);
      el.style.strokeDasharray = '';
    });
  };
}
