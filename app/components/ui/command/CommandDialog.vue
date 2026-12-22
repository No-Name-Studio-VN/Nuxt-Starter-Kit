<script setup lang="ts">
import type { DialogRootEmits, DialogRootProps } from 'reka-ui'
import { reactiveOmit } from '@vueuse/core'
import { useForwardPropsEmits } from 'reka-ui'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import Command from './Command.vue'

const props = withDefaults(defineProps<DialogRootProps & {
  title?: string
  description?: string
  shouldFilter?: boolean
}>(), {
  shouldFilter: true,
})
const emits = defineEmits<DialogRootEmits>()

const delegatedProps = reactiveOmit(props, 'title', 'description', 'shouldFilter')
const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <Dialog v-bind="forwarded">
    <DialogContent class="flex flex-col gap-0 overflow-hidden p-0">
      <DialogHeader class="sr-only">
        <DialogTitle>{{ title ?? $t('common.command_palette') }}</DialogTitle>
        <DialogDescription>{{ description ?? $t('common.command_palette_description') }}</DialogDescription>
      </DialogHeader>
      <Command class="min-h-0 flex-1" :should-filter="shouldFilter">
        <slot />
      </Command>
      <slot name="footer" />
    </DialogContent>
  </Dialog>
</template>
