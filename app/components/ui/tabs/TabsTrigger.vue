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

const props = defineProps<TabsTriggerProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = reactiveOmit(props, 'class')
const forwardedProps = useForwardProps(delegatedProps)

const tabsContext = injectTabsRootContext()
const isActive = computed(() => tabsContext.modelValue.value === props.value)
const isSlotted = computed(() => props.asChild || props.as === 'template')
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
      'relative focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring text-muted-foreground inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 not-disabled:not-data-[disabled]:cursor-pointer data-[state=active]:text-foreground data-[state=inactive]:not-disabled:not-data-[disabled]:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=\'size-\'])]:size-4',
      isSlotted && 'data-[state=active]:bg-background data-[state=active]:shadow-sm dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30',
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
        class="pointer-events-none absolute inset-0 z-0 rounded-md border border-transparent bg-background shadow-sm dark:border-input dark:bg-input/30"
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
