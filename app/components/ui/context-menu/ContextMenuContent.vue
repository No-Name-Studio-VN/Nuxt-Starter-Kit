<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { motion } from 'motion-v'
import {
  ContextMenuContent,
  type ContextMenuContentEmits,
  type ContextMenuContentProps,
  ContextMenuPortal,
  useForwardPropsEmits,
} from 'reka-ui'
import { cn } from '@/lib/utils'
import { useSafeAreaCollisionPadding } from '@/composables/useSafeAreaCollisionPadding'
import { useMenuContentMotion } from '@/composables/useMenuMotion'

defineOptions({
  inheritAttrs: false,
})

const props = defineProps<ContextMenuContentProps & { class?: HTMLAttributes['class'] }>()
const emits = defineEmits<ContextMenuContentEmits>()

const delegatedProps = reactiveOmit(props, 'class')

const forwarded = useForwardPropsEmits(delegatedProps, emits)
const { initial, animate, transition } = useMenuContentMotion()
const safeAreaCollisionPadding = useSafeAreaCollisionPadding()
</script>

<template>
  <ContextMenuPortal>
    <ContextMenuContent
      data-slot="context-menu-content"
      v-bind="{ ...$attrs, ...forwarded }"
      :collision-padding="props.collisionPadding ?? safeAreaCollisionPadding"
      :class="
        cn(
          'bg-popover text-popover-foreground motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0 motion-safe:data-[state=closed]:zoom-out-95 z-50 max-h-(--reka-context-menu-content-available-height) min-w-[8rem] origin-(--reka-context-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border p-1 shadow-md',
          props.class,
        )
      "
    >
      <slot v-if="props.asChild || props.as === 'template'" />
      <motion.div
        v-else
        role="none"
        data-slot="context-menu-content-motion"
        :initial="initial"
        :animate="animate"
        :transition="transition"
      >
        <slot />
      </motion.div>
    </ContextMenuContent>
  </ContextMenuPortal>
</template>
