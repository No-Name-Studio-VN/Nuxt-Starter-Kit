<script setup lang="ts">
import type { TabsListProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { useId } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { LayoutGroup } from 'motion-v'
import { TabsList } from 'reka-ui'
import { cn } from '@/lib/utils'

// LayoutGroup renders a fragment, so fallthrough attributes go to the tablist.
defineOptions({
  inheritAttrs: false,
})

const props = defineProps<TabsListProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = reactiveOmit(props, 'class')
const layoutGroupId = useId()
</script>

<template>
  <LayoutGroup :id="layoutGroupId" :inherit="false">
    <TabsList
      data-slot="tabs-list"
      v-bind="{ ...delegatedProps, ...$attrs }"
      :class="cn(
        'bg-muted text-muted-foreground relative inline-flex h-9 w-fit items-center justify-center rounded-lg p-[3px]',
        props.class,
      )"
    >
      <slot />
    </TabsList>
  </LayoutGroup>
</template>
