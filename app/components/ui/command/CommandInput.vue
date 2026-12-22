<script setup lang="ts">
import { reactiveOmit } from '@vueuse/core'
import { Search } from '@lucide/vue'
import { ListboxFilter, type ListboxFilterEmits, type ListboxFilterProps, useForwardProps } from 'reka-ui'
import { type HTMLAttributes, watch } from 'vue'

import { cn } from '@/lib/utils'

import { useCommand } from '.'

defineOptions({
  inheritAttrs: false,
})

const props = defineProps<
  ListboxFilterProps & {
    class?: HTMLAttributes['class']
  }
>()

const emits = defineEmits<ListboxFilterEmits>()

const delegatedProps = reactiveOmit(props, 'class', 'modelValue')

const forwardedProps = useForwardProps(delegatedProps)

const { filterState } = useCommand()

let syncingFromParent = false
watch(() => props.modelValue, (value) => {
  if (value === undefined) return

  syncingFromParent = true
  filterState.search = value
  syncingFromParent = false
}, { immediate: true })

// Emit before an item selection can close the dialog and unmount the input.
watch(() => filterState.search, (value) => {
  if (!syncingFromParent) emits('update:modelValue', value)
}, { flush: 'sync' })
</script>

<template>
  <div
    data-slot="command-input-wrapper"
    class="flex h-12 items-center gap-2 border-b px-3"
  >
    <Search class="size-4 shrink-0 opacity-50" />
    <ListboxFilter
      v-bind="{ ...forwardedProps, ...$attrs }"
      v-model="filterState.search"
      data-slot="command-input"
      auto-focus
      :class="
        cn(
          'placeholder:text-muted-foreground flex h-12 w-full rounded-md bg-transparent py-3 text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50',
          props.class,
        )
      "
    />
  </div>
</template>
