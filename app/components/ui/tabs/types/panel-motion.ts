import type { injectTabsRootContext } from 'reka-ui'

export type TabsContext = NonNullable<ReturnType<typeof injectTabsRootContext>>

export interface TabsPanelRegistration {
  readonly value: string | number
  readonly element: HTMLElement | undefined
  readonly canLeave: boolean
  setLeaving: (value: boolean) => void
}
