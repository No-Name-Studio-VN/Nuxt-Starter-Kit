<script setup lang="ts">
import type { TabsContentProps } from 'reka-ui'
import type { ComponentPublicInstance, HTMLAttributes } from 'vue'
import { onBeforeUnmount, onMounted, shallowRef, useAttrs, useTemplateRef } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { TabsContent, injectTabsRootContext } from 'reka-ui'
import { cn } from '@/lib/utils'
import { registerTabsPanel } from './panel-motion'

defineOptions({ inheritAttrs: false })

const props = defineProps<TabsContentProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = reactiveOmit(props, 'class', 'forceMount')
const tabs = injectTabsRootContext()
const content = useTemplateRef<ComponentPublicInstance>('content')
const attrs = useAttrs()
const leaving = shallowRef(false)
let unregister: (() => void) | undefined

onMounted(() => {
  unregister = registerTabsPanel(tabs, {
    get value() { return props.value },
    get canLeave() { return !props.forceMount || 'hidden' in attrs },
    get element() {
      const element: unknown = content.value?.$el
      return element instanceof HTMLElement ? element : undefined
    },
    setLeaving(value) { leaving.value = value },
  })
})

onBeforeUnmount(() => unregister?.())
</script>

<template>
  <TabsContent
    ref="content"
    data-slot="tabs-content"
    :class="cn('flex-1 outline-none', props.class)"
    v-bind="{ ...delegatedProps, ...$attrs, ...(leaving ? { hidden: false, inert: true, 'aria-hidden': true } : {}) }"
    :force-mount="props.forceMount || leaving"
  >
    <slot />
  </TabsContent>
</template>
