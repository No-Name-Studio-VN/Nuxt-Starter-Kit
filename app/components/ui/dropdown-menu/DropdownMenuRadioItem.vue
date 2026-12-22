<script setup lang="ts">
import { reactiveOmit } from '@vueuse/core'
import { Circle } from '@lucide/vue'
import { motion } from 'motion-v'
import {
  DropdownMenuItemIndicator,
  DropdownMenuRadioItem,
  type DropdownMenuRadioItemEmits,
  type DropdownMenuRadioItemProps,
  useForwardExpose,
  useForwardPropsEmits,
} from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '@/lib/utils'
import { useMenuItemMotion } from '@/composables/useMenuMotion'

defineOptions({
  inheritAttrs: false,
})

const props = defineProps<DropdownMenuRadioItemProps & { class?: HTMLAttributes['class'] }>()

const emits = defineEmits<DropdownMenuRadioItemEmits>()

const delegatedProps = reactiveOmit(props, 'class')

const forwarded = useForwardPropsEmits(delegatedProps, emits)
const { forwardRef } = useForwardExpose()
const { initial, animate, transition } = useMenuItemMotion()
</script>

<template>
  <motion.div
    role="none"
    data-slot="dropdown-menu-item-motion"
    :initial="initial"
    :animate="animate"
    :transition="transition"
  >
    <DropdownMenuRadioItem
      data-slot="dropdown-menu-radio-item"
      :ref="forwardRef"
      v-bind="{ ...forwarded, ...$attrs }"
      :class="
        cn(
          `focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`,
          props.class,
        )
      "
    >
      <span class="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        <DropdownMenuItemIndicator>
          <Circle class="size-2 fill-current" />
        </DropdownMenuItemIndicator>
      </span>
      <slot />
    </DropdownMenuRadioItem>
  </motion.div>
</template>
