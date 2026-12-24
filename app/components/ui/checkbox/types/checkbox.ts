import type { CheckboxRootProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

export interface CheckboxProps extends CheckboxRootProps {
  class?: HTMLAttributes['class']
  label?: string
  description?: string
}
