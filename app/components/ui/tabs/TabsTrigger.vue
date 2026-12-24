<script setup lang="ts">
import type { Transition } from 'motion-v'
import type { TabsTriggerProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { computed } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { motion, useReducedMotion } from 'motion-v'
import { TabsTrigger, injectTabsRootContext, useForwardProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const SEGMENT_SPRING = {
  bounce: 0,
  duration: 0.3,
  type: 'spring',
} satisfies Transition

const props = defineProps<TabsTriggerProps & {
  class?: HTMLAttributes['class']
  variant?: 'default' | 'line'
}>()

const delegatedProps = reactiveOmit(props, 'class', 'variant')
const forwardedProps = useForwardProps(delegatedProps)

const tabsContext = injectTabsRootContext()
const isActive = computed(() => tabsContext.modelValue.value === props.value)
const isSlotted = computed(() => props.asChild || props.as === 'template')
const isLine = computed(() => props.variant === 'line')
const shouldReduceMotion = useReducedMotion()
const indicatorTransition = computed(() =>
  shouldReduceMotion.value ? { duration: 0 } : SEGMENT_SPRING,
)
</script>

<template>
  <TabsTrigger
    data-slot="tabs-trigger"
    v-bind="forwardedProps"
    :class="cn(
      'focus-visible:ring-ring/50 focus-visible:outline-ring text-muted-foreground relative inline-flex flex-1 items-center justify-center gap-1.5 text-sm whitespace-nowrap focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 not-disabled:not-data-[disabled]:cursor-pointer data-[state=active]:text-foreground data-[state=inactive]:not-disabled:not-data-[disabled]:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=\'size-\'])]:size-4',
      isLine ? [
        'h-full bg-transparent px-4 pt-2 pb-3 font-semibold',
        'before:pointer-events-none before:absolute before:inset-x-3 before:-bottom-px before:h-0.5 before:scale-x-60 before:bg-primary/40 before:opacity-0',
        'motion-safe:data-[state=inactive]:before:transition-[opacity,scale] motion-safe:data-[state=inactive]:before:duration-150 motion-safe:data-[state=inactive]:before:ease-out',
        'data-[state=inactive]:not-disabled:not-data-[disabled]:hover:before:scale-x-100 data-[state=inactive]:not-disabled:not-data-[disabled]:hover:before:opacity-100',
        isSlotted && 'data-[state=active]:after:pointer-events-none data-[state=active]:after:absolute data-[state=active]:after:inset-x-0 data-[state=active]:after:-bottom-px data-[state=active]:after:h-0.5 data-[state=active]:after:bg-primary',
      ] : [
        'focus-visible:border-ring h-[calc(100%-1px)] rounded-md border border-transparent px-2 py-1 font-medium transition-colors duration-150',
        isSlotted && 'data-[state=active]:bg-background data-[state=active]:shadow-sm dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30',
      ],
      props.class,
    )"
  >
    <!-- Keep the caller's element as the primitive root in as-child mode. -->
    <slot v-if="isSlotted" />
    <template v-else>
      <motion.span
        v-if="isActive"
        data-slot="tabs-indicator"
        aria-hidden="true"
        :class="cn(
          'pointer-events-none absolute z-0',
          isLine
            ? 'inset-x-0 -bottom-px h-0.5 bg-primary'
            : 'inset-0 rounded-md border border-transparent bg-background shadow-sm dark:border-input dark:bg-input/30',
        )"
        :layout="!shouldReduceMotion"
        :layout-id="shouldReduceMotion ? undefined : 'tabs-indicator'"
        :style="{ originY: '0px' }"
        :transition="indicatorTransition"
      />
      <span class="relative z-10 inline-flex items-center justify-center gap-1.5">
        <slot />
      </span>
    </template>
  </TabsTrigger>
</template>
