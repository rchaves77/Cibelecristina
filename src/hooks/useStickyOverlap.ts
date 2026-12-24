import { useEffect, RefObject } from 'react';

/**
 * Sticky Section Reveal / Scroll Overlap Controller
 *
 * Keeps each direct `.sticky-layer` section pinned via `position: sticky` while
 * the next layer rises smoothly from the bottom of the viewport over it.
 *
 * - Short sections (height <= available viewport) pin directly below the sticky header.
 * - Tall sections (height > available viewport) scroll naturally until their bottom
 *   edge reaches the bottom of the viewport, then lock in place (`top = viewportH - sectionH`)
 *   so 100% of content remains readable before the next layer glides over them.
 * - Updates `--overlap-progress` (0 -> 1) via passive rAF for smooth GPU-composited
 *   depth recession and subtle dimming scrim without blocking scroll or clicks.
 * - Automatically disables motion when `prefers-reduced-motion: reduce` is active.
 */
export function useStickyOverlap(
  containerRef: RefObject<HTMLElement | null>,
  deps: ReadonlyArray<unknown> = []
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    const getLayers = (): HTMLElement[] =>
      Array.from(container.querySelectorAll<HTMLElement>('[data-sticky-layer]'));

    const getHeaderHeight = (): number => {
      const header = document.querySelector<HTMLElement>('.site-header');
      return header ? Math.round(header.getBoundingClientRect().height) : 64;
    };

    const recalcStickyOffsets = () => {
      const layers = getLayers();
      const viewportH = window.innerHeight;
      const headerH = getHeaderHeight();

      if (reducedMotionQuery.matches) {
        layers.forEach((layer) => {
          layer.style.removeProperty('--sticky-top');
          layer.style.setProperty('--overlap-progress', '0');
        });
        return;
      }

      layers.forEach((layer) => {
        const sectionH = layer.offsetHeight;
        // If taller than remaining viewport, pin once the bottom edge reaches viewport bottom
        const availableH = Math.max(240, viewportH - headerH);
        const topOffset = sectionH > availableH ? viewportH - sectionH : headerH;
        layer.style.setProperty('--sticky-top', `${Math.round(topOffset)}px`);
      });
    };

    const updateOverlapProgress = () => {
      rafId = 0;
      const layers = getLayers();

      if (reducedMotionQuery.matches) {
        layers.forEach((layer) => layer.style.setProperty('--overlap-progress', '0'));
        return;
      }

      const viewportH = window.innerHeight || 1;
      const footer = document.querySelector<HTMLElement>('.overlap-footer-layer');

      for (let i = 0; i < layers.length; i++) {
        const current = layers[i];
        const nextEl = layers[i + 1] || footer;

        if (!nextEl) {
          current.style.setProperty('--overlap-progress', '0');
          continue;
        }

        const nextRect = nextEl.getBoundingClientRect();
        // Progress goes 0 -> 1 smoothly as the next layer rises from the bottom edge to the top
        const rawProgress = (viewportH - nextRect.top) / viewportH;
        const clamped = Math.max(0, Math.min(1, rawProgress));
        current.style.setProperty('--overlap-progress', clamped.toFixed(4));
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateOverlapProgress);
      }
    };

    const handleResize = () => {
      recalcStickyOffsets();
      scheduleUpdate();
    };

    recalcStickyOffsets();
    updateOverlapProgress();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            recalcStickyOffsets();
            scheduleUpdate();
          })
        : null;

    if (resizeObserver) {
      getLayers().forEach((layer) => resizeObserver.observe(layer));
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    reducedMotionQuery.addEventListener('change', handleResize);

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', handleResize);
      reducedMotionQuery.removeEventListener('change', handleResize);
      if (resizeObserver) resizeObserver.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, ...deps]);
}
