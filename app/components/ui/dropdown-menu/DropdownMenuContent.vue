<script setup lang="ts">
import { reactiveOmit } from '@vueuse/core'
import { motion } from 'motion-v'
import {
  DropdownMenuContent,
  type DropdownMenuContentEmits,
  type DropdownMenuContentProps,
  DropdownMenuPortal,
  useForwardPropsEmits,
} from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '@/lib/utils'
import { useSafeAreaCollisionPadding } from '@/composables/useSafeAreaCollisionPadding'
import { useMenuContentMotion } from '@/composables/useMenuMotion'

defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<DropdownMenuContentProps & { class?: HTMLAttributes['class'] }>(),
  {
    sideOffset: 4,
  },
)
const emits = defineEmits<DropdownMenuContentEmits>()

const delegatedProps = reactiveOmit(props, 'class')

const forwarded = useForwardPropsEmits(delegatedProps, emits)
const { initial, animate, transition } = useMenuContentMotion()
const safeAreaCollisionPadding = useSafeAreaCollisionPadding()
</script>

<template>
  <DropdownMenuPortal>
    <DropdownMenuContent
      data-slot="dropdown-menu-content"
      v-bind="{ ...$attrs, ...forwarded }"
      :collision-padding="props.collisionPadding ?? safeAreaCollisionPadding"
      :class="
        cn(
          'bg-popover text-popover-foreground motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0 motion-safe:data-[state=closed]:zoom-out-95 z-50 max-h-(--reka-dropdown-menu-content-available-height) min-w-[8rem] origin-(--reka-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border p-1 shadow-md',
          props.class,
        )
      "
    >
      <slot v-if="props.asChild || props.as === 'template'" />
      <motion.div
        v-else
        role="none"
        data-slot="dropdown-menu-content-motion"
        :initial="initial"
        :animate="animate"
        :transition="transition"
      >
        <slot />
      </motion.div>
    </DropdownMenuContent>
  </DropdownMenuPortal>
</template>
