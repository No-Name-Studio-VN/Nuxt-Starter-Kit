<script setup lang="ts">
import { reactiveOmit } from '@vueuse/core'
import { motion } from 'motion-v'
import {
  DropdownMenuSubContent,
  type DropdownMenuSubContentEmits,
  type DropdownMenuSubContentProps,
  useForwardPropsEmits,
} from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '@/lib/utils'
import { useSafeAreaCollisionPadding } from '@/composables/useSafeAreaCollisionPadding'
import { useMenuContentMotion } from '@/composables/useMenuMotion'

const props = defineProps<DropdownMenuSubContentProps & { class?: HTMLAttributes['class'] }>()
const emits = defineEmits<DropdownMenuSubContentEmits>()

const delegatedProps = reactiveOmit(props, 'class')

const forwarded = useForwardPropsEmits(delegatedProps, emits)
const { initial, animate, transition } = useMenuContentMotion()
const safeAreaCollisionPadding = useSafeAreaCollisionPadding()
</script>

<template>
  <DropdownMenuSubContent
    data-slot="dropdown-menu-sub-content"
    v-bind="forwarded"
    :collision-padding="props.collisionPadding ?? safeAreaCollisionPadding"
    :class="
      cn(
        'bg-popover text-popover-foreground motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0 motion-safe:data-[state=closed]:zoom-out-95 z-50 min-w-[8rem] origin-(--reka-dropdown-menu-content-transform-origin) overflow-hidden rounded-md border p-1 shadow-lg',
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
  </DropdownMenuSubContent>
</template>
