import { useEffect } from 'react';

// Closes an open row when a click lands outside it. Ignored: a click inside
// the open row itself, inside the photo overlay (it is portaled into <body>,
// so it is "outside" in the DOM but belongs to the row), and on another
// row's head in the same list — that head opens itself, and closing here
// too would undo it.
export function useClickAway(listRef, active, close, { row, head }) {
  useEffect(() => {
    if (!active) return undefined;

    const onClick = (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (t.closest(`${row}[data-open='true']`)) return;
      if (t.closest('.lb')) return;
      const list = listRef.current;
      if (list && list.contains(t) && t.closest(head)) return;
      close();
    };

    // pointerdown rather than click: it fires before the photo overlay's own
    // mousedown closes it, so the press that dismisses the photos is still
    // seen as "inside" and leaves the row open.
    document.addEventListener('pointerdown', onClick);
    return () => document.removeEventListener('pointerdown', onClick);
  }, [listRef, active, close, row, head]);
}

export default useClickAway;
