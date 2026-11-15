import { useEffect, useRef } from 'react';

// Adds `.is-in` to every `.reveal` inside the returned ref once it scrolls
// into view. One observer per mount. By default elements are unobserved
// after revealing so nothing re-animates on the way back up; with
// `{ repeat: true }` an element that leaves the viewport entirely goes back
// to hidden, so it reveals again whichever way you scroll back to it.
export function useReveal(deps = [], { repeat = false } = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;

    const collect = () =>
      Array.from(root.querySelectorAll(repeat ? '.reveal' : '.reveal:not(.is-in)'));

    if (typeof IntersectionObserver === 'undefined') {
      collect().forEach((el) => el.classList.add('is-in'));
      return undefined;
    }

    const io = new IntersectionObserver(
      (entries) => {
        // Whatever arrives together is staggered among itself, so a list
        // scrolled into view ripples in rather than landing as one block.
        let n = 0;
        entries.forEach((entry) => {
          const el = entry.target;
          if (!entry.isIntersecting) {
            // Fully out of view: reset, with no delay, ready to reveal again.
            if (repeat) {
              el.style.setProperty('--d', '0ms');
              el.classList.remove('is-in');
            }
            return;
          }
          if (entry.intersectionRatio < 0.08 || el.classList.contains('is-in')) return;
          el.style.setProperty('--d', `${Math.min(n, 8) * 45}ms`);
          n += 1;
          el.classList.add('is-in');
          if (!repeat) io.unobserve(el);
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: [0, 0.08] }
    );

    const observeAll = () => collect().forEach((el) => io.observe(el));
    observeAll();

    // Pick up `.reveal` nodes added after mount (HMR, lazily rendered rows),
    // so nothing can get stranded at opacity 0.
    const mo = new MutationObserver(observeAll);
    mo.observe(root, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return ref;
}

export default useReveal;
