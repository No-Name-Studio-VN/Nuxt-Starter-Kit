<script setup lang="ts">
import type { PrimitiveProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import type { ButtonVariants } from '.'
import { computed } from 'vue'
import { Primitive, useForwardExpose } from 'reka-ui'
import { Spinner } from '@/components/ui/spinner'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { buttonVariants } from '.'

defineOptions({
  inheritAttrs: false,
})

interface Props extends PrimitiveProps {
  variant?: ButtonVariants['variant']
  size?: ButtonVariants['size']
  class?: HTMLAttributes['class']
  isLoading?: boolean
  loadingLabel?: string
  disabled?: boolean
  title?: string
}

const props = withDefaults(defineProps<Props>(), {
  as: 'button',
  isLoading: false,
  disabled: false,
})

const { forwardRef } = useForwardExpose()
const hasTitle = computed(() => Boolean(props.title))
const isDisabled = computed(() => props.disabled || props.isLoading)

const buttonClass = computed(() =>
  cn(
    buttonVariants({ variant: props.variant, size: props.size }),
    'relative overflow-hidden',
    isDisabled.value && 'pointer-events-none',
    props.class,
  ),
)

function handleClick(event: MouseEvent) {
  if (!isDisabled.value) return

  // Slotted links do not have native disabled click handling.
  event.preventDefault()
  event.stopImmediatePropagation()
}
</script>

<template>
  <TooltipProvider v-if="hasTitle">
    <Tooltip>
      <TooltipTrigger
        :key="isDisabled ? 'disabled' : 'enabled'"
        :as="isDisabled ? 'span' : undefined"
        :as-child="!isDisabled"
        :class="isDisabled ? 'inline-flex' : undefined"
        :tabindex="isDisabled ? 0 : undefined"
        @click.capture="handleClick"
      >
        <Primitive
          :ref="forwardRef"
          data-slot="button"
          :as="as"
          :as-child="asChild"
          :class="buttonClass"
          @click.capture="handleClick"
          v-bind="{ ...$attrs, ...(isDisabled ? { tabindex: -1 } : {}) }"
          :disabled="isDisabled"
        >
          <Spinner
            v-if="isLoading"
            variant="default"
            size="sm"
            :label="loadingLabel"
            class="text-current"
          />
          <slot v-else />
        </Primitive>
      </TooltipTrigger>
      <TooltipContent>{{ title }}</TooltipContent>
    </Tooltip>
  </TooltipProvider>

  <Primitive
    v-else
    :ref="forwardRef"
    data-slot="button"
    :as="as"
    :as-child="asChild"
    :class="buttonClass"
    @click.capture="handleClick"
    v-bind="{ ...$attrs, ...(isDisabled ? { tabindex: -1 } : {}) }"
    :disabled="isDisabled"
  >
    <Spinner
      v-if="isLoading"
      variant="default"
      size="sm"
      :label="loadingLabel"
      class="text-current"
    />
    <slot v-else />
  </Primitive>
</template>
