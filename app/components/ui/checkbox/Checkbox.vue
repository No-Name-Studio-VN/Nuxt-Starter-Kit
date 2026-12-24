<script lang="ts">
import type { Transition } from 'motion-v'
import { createSharedComposable, reactiveOmit } from '@vueuse/core'
import { motion, useReducedMotion } from 'motion-v'

const useCheckboxReducedMotion = createSharedComposable(useReducedMotion)

// Matching commands let Motion interpolate the same path between both marks.
const CHECK_PATH = 'M4.25 9.25 L7.25 12.25 L13.75 5.75'
const DASH_PATH = 'M4.75 9 L9 9 L13.25 9'
const CHECK_MARK = { d: CHECK_PATH, pathLength: 1, opacity: 1 }
const DASH_MARK = { d: DASH_PATH, pathLength: 1, opacity: 1 }
const HIDDEN_MARK = { d: CHECK_PATH, pathLength: 0, opacity: 0 }

const MARK_SPRING = { type: 'spring', duration: 0.24, bounce: 0 } satisfies Transition
const MARK_EXIT = {
  default: { type: 'tween', duration: 0.13, ease: 'easeIn' },
  // Let a mixed mark retract before restoring the hidden check shape.
  d: { type: 'tween', duration: 0, delay: 0.13 },
} satisfies Transition
const INSTANT = { type: false } satisfies Transition
</script>

<script setup lang="ts">
import type { CheckboxRootEmits } from 'reka-ui'
import type { CheckboxProps } from './types/checkbox'
import { CheckboxIndicator, CheckboxRoot, useForwardPropsEmits } from 'reka-ui'
import { computed, useId } from 'vue'
import { cn } from '@/lib/utils'

defineOptions({ inheritAttrs: false })

const props = defineProps<CheckboxProps>()
const emits = defineEmits<CheckboxRootEmits>()

const delegatedProps = reactiveOmit(props, 'class', 'label', 'description')
const forwarded = useForwardPropsEmits(delegatedProps, emits)

const isSlotted = computed(() => props.asChild || props.as === 'template')
const hasCopy = computed(() => !isSlotted.value && !!(props.label || props.description))
const descriptionId = `checkbox-description-${useId()}`
const shouldReduceMotion = useCheckboxReducedMotion()

function describeBy(value: unknown) {
  const external = typeof value === 'string' ? value : undefined
  if (isSlotted.value || !props.description)
    return external

  return external ? `${external} ${descriptionId}` : descriptionId
}
</script>

<template>
  <CheckboxRoot
    v-slot="{ state }"
    v-bind="{ ...forwarded, ...$attrs }"
    data-slot="checkbox"
    :aria-label="$attrs['aria-label'] ?? (hasCopy ? props.label : undefined)"
    :aria-describedby="describeBy($attrs['aria-describedby'])"
    :class="cn(
      'group/checkbox peer relative inline-flex min-w-0 shrink-0 cursor-pointer outline-none aria-disabled:cursor-not-allowed data-disabled:opacity-50',
      hasCopy
        ? 'min-h-9 max-w-full items-start gap-2.5 py-2 text-start'
        : 'size-4 items-center justify-center rounded-[4px] after:absolute after:top-1/2 after:left-1/2 after:size-9 after:-translate-1/2 after:content-[\'\']',
      isSlotted && 'border-input border shadow-xs focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive',
      props.class,
    )"
  >
    <!-- As with other primitives, as-child gives the caller ownership of the trigger markup. -->
    <slot v-if="isSlotted" />
    <template v-else>
      <span
        :class="cn(
          'relative isolate grid size-4 shrink-0 place-items-center rounded-[4px] border border-input text-primary-foreground shadow-xs',
          'before:absolute before:inset-0 before:-z-10 before:scale-50 before:rounded-[2px] before:bg-primary before:opacity-0 before:transition-[scale,opacity] before:duration-150 before:ease-out',
          'group-data-[state=checked]/checkbox:border-primary group-data-[state=checked]/checkbox:before:scale-100 group-data-[state=checked]/checkbox:before:opacity-100',
          'group-data-[state=indeterminate]/checkbox:border-primary group-data-[state=indeterminate]/checkbox:before:scale-100 group-data-[state=indeterminate]/checkbox:before:opacity-100',
          'transition-[border-color,box-shadow] group-focus-visible/checkbox:border-ring group-focus-visible/checkbox:ring-[3px] group-focus-visible/checkbox:ring-ring/50 group-focus-visible/checkbox:outline-hidden',
          'group-aria-invalid/checkbox:border-destructive group-aria-invalid/checkbox:ring-destructive/20',
          hasCopy && 'mt-0.5',
        )"
      >
        <CheckboxIndicator
          v-if="$slots.default"
          data-slot="checkbox-indicator"
          class="flex items-center justify-center text-current transition-none"
        >
          <slot />
        </CheckboxIndicator>
        <svg
          v-else
          data-slot="checkbox-indicator"
          aria-hidden="true"
          class="pointer-events-none absolute inset-0 m-auto size-full"
          viewBox="0 0 18 18"
          fill="none"
        >
          <motion.path
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
            :initial="false"
            :animate="state === true ? CHECK_MARK : state === 'indeterminate' ? DASH_MARK : HIDDEN_MARK"
            :transition="shouldReduceMotion ? INSTANT : state === false ? MARK_EXIT : MARK_SPRING"
          />
        </svg>
      </span>
      <span v-if="hasCopy" class="flex min-w-0 flex-col gap-0.5 wrap-anywhere text-sm leading-5 whitespace-normal">
        <span v-if="props.label" class="font-medium">{{ props.label }}</span>
        <span v-if="props.description" :id="descriptionId" class="text-muted-foreground">{{ props.description }}</span>
      </span>
    </template>
  </CheckboxRoot>
</template>
