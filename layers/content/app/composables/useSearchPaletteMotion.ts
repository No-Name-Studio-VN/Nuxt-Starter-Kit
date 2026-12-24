import type { Ref } from 'vue';
import { useResizeObserver } from '@vueuse/core';
import { useReducedMotion, useSpring } from 'motion-v';
import type { SearchPaletteGroup } from '#layers/content/types/search-palette';

const maxFrameHeight = 342;
const maxGlide = 160;
const spring = { stiffness: 480, damping: 38, mass: 0.8 };

export function useSearchPaletteMotion(
  content: Readonly<Ref<HTMLElement | null>>,
  activeId: Readonly<Ref<string | undefined>>,
  groups: Readonly<Ref<readonly SearchPaletteGroup[]>>,
) {
  const reduceMotion = useReducedMotion();
  const frameHeight = useSpring(0, spring);
  const highlightY = useSpring(0, spring);
  const highlightHeight = useSpring(0, spring);
  const frameMeasured = shallowRef(false);
  const highlightVisible = shallowRef(false);
  const rowAnimations = new Map<HTMLElement, Animation>();
  const previousPositions = new Map<string, number>();
  let frameTarget = 0;
  let highlightTargetY = 0;
  let highlightTargetHeight = 0;

  function findActiveRow() {
    const id = activeId.value;
    const root = content.value;
    if (!id || !root) return;
    const row = root.ownerDocument.getElementById(id);
    if (row && root.contains(row)) return row;
  }

  function measureHighlight() {
    const row = findActiveRow();
    if (!row) {
      highlightVisible.value = false;
      return;
    }
    const y = row.offsetTop;
    const height = row.offsetHeight;
    const snap =
      reduceMotion.value || !highlightVisible.value || Math.abs(y - highlightY.get()) > maxGlide;
    if (snap) {
      highlightY.jump(y);
      highlightHeight.jump(height);
    } else {
      if (y !== highlightTargetY) highlightY.set(y);
      if (height !== highlightTargetHeight) highlightHeight.set(height);
    }
    highlightTargetY = y;
    highlightTargetHeight = height;
    highlightVisible.value = true;
  }

  function measure() {
    const root = content.value;
    if (!root) {
      frameMeasured.value = false;
      highlightVisible.value = false;
      return;
    }
    const height = Math.min(root.offsetHeight, maxFrameHeight);
    if (!frameMeasured.value || reduceMotion.value) frameHeight.jump(height);
    else if (height !== frameTarget) frameHeight.set(height);
    frameTarget = height;
    frameMeasured.value = true;
    measureHighlight();
  }

  function rows(root: HTMLElement) {
    return root.querySelectorAll<HTMLElement>('[data-palette-key]');
  }

  function cancelRowAnimations() {
    for (const animation of rowAnimations.values()) animation.cancel();
    rowAnimations.clear();
  }

  // Read the old visual positions before Vue patches; then animate only retained rows
  // with small displacements. Subtract the content origin to ignore scroll and entry motion.
  watch(
    groups,
    () => {
      previousPositions.clear();
      const root = content.value;
      if (!root || reduceMotion.value) return;
      const origin = root.getBoundingClientRect().top;
      for (const row of rows(root)) {
        const key = row.dataset.paletteKey;
        if (key) previousPositions.set(key, row.getBoundingClientRect().top - origin);
      }
    },
    { flush: 'pre' },
  );

  watch(
    groups,
    () => {
      cancelRowAnimations();
      const root = content.value;
      if (root && !reduceMotion.value && previousPositions.size) {
        // Collect all offsets before starting any compositor animations.
        const moves = Array.from(rows(root), (row) => {
          const previous = previousPositions.get(row.dataset.paletteKey ?? '');
          return { row, distance: previous === undefined ? 0 : previous - row.offsetTop };
        });
        for (const { row, distance } of moves) {
          if (Math.abs(distance) < 1 || Math.abs(distance) > maxGlide || !row.animate) continue;
          const animation = row.animate(
            [{ transform: `translateY(${distance}px)` }, { transform: 'translateY(0)' }],
            { duration: 180, easing: 'cubic-bezier(.2,.75,.25,1)' },
          );
          rowAnimations.set(row, animation);
          animation.onfinish = () => {
            if (rowAnimations.get(row) === animation) rowAnimations.delete(row);
          };
        }
      }
      previousPositions.clear();
      measure();
    },
    { flush: 'post' },
  );

  useResizeObserver(content, measure, { box: 'border-box' });
  watch(
    content,
    (root) => {
      if (!root) {
        cancelRowAnimations();
        frameHeight.stop();
        highlightY.stop();
        highlightHeight.stop();
      }
      measure();
    },
    { flush: 'post' },
  );
  watch(activeId, measureHighlight, { flush: 'post' });
  watch(
    reduceMotion,
    (reduce) => {
      if (reduce) cancelRowAnimations();
      measure();
    },
    { flush: 'post' },
  );
  onScopeDispose(() => {
    cancelRowAnimations();
    frameHeight.stop();
    highlightY.stop();
    highlightHeight.stop();
  });

  return {
    reduceMotion,
    frameStyle: computed(() => (frameMeasured.value ? { height: frameHeight } : undefined)),
    highlightStyle: { y: highlightY, height: highlightHeight },
    highlightVisible,
    findActiveRow,
  };
}
