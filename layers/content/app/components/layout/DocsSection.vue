<script setup lang="ts">
import { ChevronRightIcon } from '@lucide/vue';
import { motion, useReducedMotion } from 'motion-v';
import { docsSectionsKey } from '#layers/content/types/docs-sections';

const props = defineProps<{
  depth: number;
  headingId?: string;
}>();
defineSlots();

const bodyId = useId();
const expanded = shallowRef(true);
const animating = shallowRef(false);
const snapOpen = shallowRef(false);
const reducedMotion = useReducedMotion();
const sections = inject(docsSectionsKey, undefined);
const transition = computed(() => ({ duration: reducedMotion.value || snapOpen.value ? 0 : 0.22 }));

function toggle() {
  snapOpen.value = false;
  animating.value = !reducedMotion.value;
  expanded.value = !expanded.value;
}

sections?.set(bodyId, () => {
  if (expanded.value && !animating.value) return false;
  // Hash scrolling must measure the fully opened layout, not an in-flight height.
  snapOpen.value = true;
  animating.value = false;
  expanded.value = true;
  return true;
});
onScopeDispose(() => sections?.delete(bodyId));
</script>

<template>
  <div
    class="min-w-0"
    :class="[
      props.depth === 2
        ? 'not-first:mt-10'
        : props.depth === 3
          ? 'not-first:mt-8'
          : 'not-first:mt-6',
    ]"
  >
    <div class="docs-section-heading relative" :class="{ 'ps-6 md:-ms-7 md:ps-7': $slots.default }">
      <slot name="heading" />
      <Button
        v-if="$slots.default"
        type="button"
        variant="ghost"
        size="icon"
        class="docs-section-toggle absolute inset-s-0 top-1/2 size-6 -translate-y-1/2"
        :aria-controls="bodyId"
        :aria-expanded="expanded"
        :aria-describedby="props.headingId"
        :aria-label="$t(expanded ? 'docs.collapse_section' : 'docs.expand_section')"
        @click="toggle"
      >
        <motion.span
          class="inline-flex"
          aria-hidden="true"
          :initial="false"
          :animate="{ rotate: expanded ? 90 : 0 }"
          :transition="transition"
        >
          <ChevronRightIcon />
        </motion.span>
      </Button>
    </div>
    <motion.div
      v-if="$slots.default"
      :id="bodyId"
      class="min-w-0"
      :class="{ 'overflow-clip': !expanded || animating, 'docs-section-snap-open': snapOpen }"
      data-docs-section-body
      :inert="!expanded"
      :aria-hidden="expanded ? undefined : true"
      :initial="false"
      :animate="{ height: expanded ? 'auto' : 0, opacity: expanded ? 1 : 0 }"
      :transition="transition"
      @animation-complete="animating = false"
    >
      <div class="docs-section-flow flow-root pt-4">
        <slot />
      </div>
    </motion.div>
  </div>
</template>

<style scoped>
.docs-section-heading :deep(:is(h2, h3, h4, h5, h6)) {
  transition: color 150ms;
}

.docs-section-heading:is(:hover, :focus-within) :deep(:is(h2, h3, h4, h5, h6)) {
  color: var(--color-muted-foreground);
}

@media (hover: hover) and (pointer: fine) {
  .docs-section-heading:not(:hover, :focus-within) .docs-section-toggle[aria-expanded='true'] {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .docs-section-heading :deep(:is(h2, h3, h4, h5, h6)) {
    transition: none;
  }
}

.docs-section-snap-open {
  height: auto !important;
  opacity: 1 !important;
}
</style>
