import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// The photos for one entry, popped up side by side over a dimmed page. A photo can arrive as a
// plain src or as { src, w, h }: the blog data carries dimensions, so that
// grid is right on first paint, while the hackathon photos are bundled
// imports with no size attached and get measured as they decode.

const normalize = (image) => (typeof image === 'string' ? { src: image } : image);

// Rows are justified on the photos' own proportions, so a row always ends
// flush with both edges and every gap is the same. Until a photo without
// stored dimensions has decoded it is assumed to be a touch wide, which is
// the common case and keeps the first paint close to the final one.
const ASSUMED = 1.4;

// When a photo is hovered it grows a little and the others are pushed
// away from it: straight out from its centre, hardest on its neighbours and
// fading with distance. Offsets are read from layout (offsetLeft/Top), which
// ignores transforms, so a push in progress never skews the next one.
const PUSH = 10; // px for an immediate neighbour
const REACH = 260; // px over which the push fades out

const push = (grid, hovered) => {
  const items = Array.from(grid.children);
  const centre = (el) => [el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight / 2];
  const [hx, hy] = hovered ? centre(hovered) : [0, 0];
  items.forEach((el) => {
    if (!hovered || el === hovered) {
      el.style.setProperty('--px', '0px');
      el.style.setProperty('--py', '0px');
      return;
    }
    const [x, y] = centre(el);
    const dx = x - hx;
    const dy = y - hy;
    const d = Math.hypot(dx, dy) || 1;
    const k = PUSH * Math.max(0, 1 - d / REACH) + 2;
    el.style.setProperty('--px', `${((dx / d) * k).toFixed(1)}px`);
    el.style.setProperty('--py', `${((dy / d) * k).toFixed(1)}px`);
  });
};

const Lightbox = ({ title, images, onClose }) => {
  const closeRef = useRef(null);
  // Proportions worked out from photos that arrived without dimensions.
  const [measured, setMeasured] = useState({});

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey, true);

    // Hold the page still underneath, and leave its scrollbar in place so
    // the layout doesn't jump sideways as the overlay opens.
    const { overflow, paddingRight } = document.body.style;
    const bar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (bar > 0) document.body.style.paddingRight = `${bar}px`;

    closeRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
    };
  }, [onClose]);

  // Rendered into <body> rather than where it sits in the tree. An overlay
  // that covers the page cannot be a descendant of the page: any ancestor
  // with a transform, a filter or a will-change becomes its containing block
  // and `position: fixed` starts measuring from that box instead of the
  // viewport. The `.rise` entrance did exactly that for a while; a portal
  // means the next thing to grow a transform cannot do it again.
  return createPortal(
    <div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(e) => {
        // A press anywhere but on a photo closes it — the gaps between them
        // included, since there is no sheet to click on any more.
        if (!e.target.closest('.lb-item, .lb-close')) onClose();
      }}
    >
      <button type="button" className="lb-close" onClick={onClose} ref={closeRef} aria-label="close">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
          <path
            d="M6 6 L18 18 M18 6 L6 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <div
        className="lb-grid"
        onMouseOver={(e) => {
          const item = e.target.closest('.lb-item');
          if (item) push(e.currentTarget, item);
        }}
        onMouseLeave={(e) => push(e.currentTarget, null)}
      >
        {images.map(normalize).map((image, i) => {
          const known = image.w && image.h ? image.w / image.h : null;
          const ratio = known || measured[image.src] || ASSUMED;
          return (
            <figure
              className="lb-item"
              style={{ '--r': ratio.toFixed(4), '--i': i }}
              key={image.src}
            >
              <img
                src={image.src}
                alt=""
                loading="lazy"
                decoding="async"
                onLoad={
                  known
                    ? undefined
                    : (e) => {
                        const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
                        if (!w || !h) return;
                        setMeasured((prev) =>
                          prev[image.src] ? prev : { ...prev, [image.src]: w / h }
                        );
                      }
                }
              />
            </figure>
          );
        })}
      </div>
    </div>,
    document.body
  );
};

export default Lightbox;
