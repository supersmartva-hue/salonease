import { useEffect } from 'react';

// Adds .in to every .reveal element as it scrolls into view (fade-up animation).
// A fail-safe timer guarantees content can never stay hidden.
export function useReveal(deps = []) {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal:not(.in)');
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    const failSafe = setTimeout(
      () => document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in')),
      2600
    );
    return () => {
      io.disconnect();
      clearTimeout(failSafe);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

// Animated number counter: counts up when the element becomes visible.
export function useCounters() {
  useEffect(() => {
    const els = document.querySelectorAll('[data-count]:not([data-done])');
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          e.target.dataset.done = '1';
          const end = +e.target.dataset.count;
          const t0 = performance.now();
          const tick = (t) => {
            const p = Math.min((t - t0) / 1600, 1);
            const v = Math.round(end * (1 - Math.pow(1 - p, 3)));
            e.target.textContent =
              v >= 1000 ? v.toLocaleString('en-PK') + '+' : String(v);
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
      { threshold: 0.5 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}
