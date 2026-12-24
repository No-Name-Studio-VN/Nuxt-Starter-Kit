import type { TabsContext, TabsPanelRegistration } from './types/panel-motion'
import { effectScope, watch } from 'vue'
import { animate } from 'motion-v'

const tabMotions = new WeakMap<TabsContext, ReturnType<typeof createTabsMotion>>()

export function registerTabsPanel(tabs: TabsContext, panel: TabsPanelRegistration) {
  let motion = tabMotions.get(tabs)
  if (!motion) {
    motion = createTabsMotion(tabs)
    tabMotions.set(tabs, motion)
  }
  const unregister = motion.register(panel)
  return () => {
    if (unregister()) tabMotions.delete(tabs)
  }
}

function createTabsMotion(tabs: TabsContext) {
  const panels = new Set<TabsPanelRegistration>()
  const scope = effectScope(true)
  let exiting: TabsPanelRegistration | undefined
  let stopTransition: ((panel?: TabsPanelRegistration) => void) | undefined

  scope.run(() => watch(tabs.modelValue, (value, oldValue) => {
    const registered = [...panels]
    const previous = registered.find(panel => panel.value === oldValue)
    const next = registered.find(panel => panel.value === value)
    const outgoing = previous?.element
    const returning = next === exiting ? next?.element : undefined

    if (!previous?.canLeave || !outgoing?.getClientRects().length || !next
      || (!returning && next.element?.getClientRects().length)) {
      stopTransition?.()
      return
    }

    // Read the visible geometry before stopping an interrupted height spring or moving the panel out of flow.
    const bounds = outgoing.getBoundingClientRect()
    const outgoingStyle = getComputedStyle(outgoing)
    const opacity = Number(outgoingStyle.opacity)
    const entryOpacity = returning ? Number(getComputedStyle(returning).opacity) : 0
    const { overflowX, overflowY } = outgoingStyle
    const reduced = outgoing.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches
    const distance = reduced ? 0 : 8 * getDirection(tabs, outgoing.id, next.element?.id)
    const axis = tabs.orientation.value === 'vertical' ? 'Y' : 'X'
    stopTransition?.()

    exiting = previous
    previous.setLeaving(true)
    const restoreOutgoing = patchStyles(outgoing, {
      'position': 'absolute',
      'top': '0px',
      'left': '0px',
      'right': 'auto',
      'bottom': 'auto',
      'box-sizing': 'border-box',
      'width': `${bounds.width}px`,
      'height': `${bounds.height}px`,
      'overflow-x': overflowX,
      'overflow-y': overflowY,
      'opacity': String(opacity),
      ...(distance ? { transform: outgoing.style.transform } : {}),
    })
    const origin = outgoing.getBoundingClientRect()
    outgoing.style.left = `${bounds.left - origin.left}px`
    outgoing.style.top = `${bounds.top - origin.top}px`

    let clearExit: (() => void) | undefined = () => {
      exiting = undefined
      previous.setLeaving(false)
      restoreOutgoing()
    }
    let clearEntry: (() => void) | undefined
    let clearHeight: (() => void) | undefined
    let fade: ReturnType<typeof animate> | undefined
    let height: ReturnType<typeof animate> | undefined

    // Reka resolves its presence state after Vue's update. Measure the new panel before the next paint.
    const frame = requestAnimationFrame(() => {
      const incoming = next.element
      if (!incoming?.getClientRects().length) {
        stopTransition?.()
        return
      }

      const incomingStyle = getComputedStyle(incoming)
      const targetOpacity = Number(incomingStyle.opacity)
      const fromTransform = distance && outgoingStyle.transform !== 'none' ? ` ${outgoingStyle.transform}` : ''
      const toTransform = distance && incomingStyle.transform !== 'none' ? ` ${incomingStyle.transform}` : ''
      clearEntry = patchStyles(incoming, {
        opacity: String(entryOpacity),
        ...(distance ? { transform: `translate${axis}(${distance}px)${toTransform}` } : {}),
      })
      fade = animate(0, 1, {
        duration: reduced ? 0.16 : 0.192,
        ease: reduced ? 'linear' : 'easeOut',
        onUpdate: (progress) => {
          outgoing.style.opacity = String(opacity * (1 - progress))
          incoming.style.opacity = String(entryOpacity + (targetOpacity - entryOpacity) * progress)
          if (distance) {
            outgoing.style.transform = `translate${axis}(${-distance * progress}px)${fromTransform}`
            incoming.style.transform = `translate${axis}(${distance * (1 - progress)}px)${toTransform}`
          }
        },
        onComplete: () => {
          clearExit?.()
          clearEntry?.()
          clearExit = clearEntry = undefined
        },
      })

      if (!reduced) {
        const naturalHeight = incoming.getBoundingClientRect().height
        if (bounds.height !== naturalHeight) {
          clearHeight = patchStyles(incoming, {
            'flex-grow': '0',
            'flex-shrink': '0',
            'flex-basis': 'auto',
            'box-sizing': 'border-box',
            'height': `${bounds.height}px`,
            'overflow-x': 'clip',
            'overflow-y': 'clip',
          })
          height = animate(bounds.height, naturalHeight, {
            type: 'spring',
            bounce: 0,
            duration: 0.384,
            onUpdate: value => { incoming.style.height = `${value}px` },
            onComplete: () => {
              clearHeight?.()
              clearHeight = undefined
            },
          })
        }
      }
    })

    stopTransition = (panel) => {
      if (panel && panel !== previous && panel !== next) return
      cancelAnimationFrame(frame)
      fade?.stop()
      height?.stop()
      clearExit?.()
      clearEntry?.()
      clearHeight?.()
      stopTransition = undefined
    }
  }, { flush: 'sync' }))

  return {
    register(panel: TabsPanelRegistration) {
      panels.add(panel)
      return () => {
        stopTransition?.(panel)
        panels.delete(panel)
        if (panels.size) return false
        scope.stop()
        return true
      }
    },
  }
}

function getDirection(tabs: TabsContext, fromId: string, toId: string | undefined) {
  const list = tabs.tabsList.value
  if (!list || !fromId || !toId) return 0
  const triggers = [...list.querySelectorAll('[role="tab"]')]
    .filter(trigger => trigger.closest('[role="tablist"]') === list)
  const from = triggers.findIndex(trigger => trigger.getAttribute('aria-controls') === fromId)
  const to = triggers.findIndex(trigger => trigger.getAttribute('aria-controls') === toId)
  if (from < 0 || to < 0) return 0
  const rtl = tabs.orientation.value === 'horizontal' && tabs.dir.value === 'rtl'
  return Math.sign(to - from) * (rtl ? -1 : 1)
}

function patchStyles(element: HTMLElement, styles: Record<string, string>) {
  const { style } = element
  const original = Object.entries(styles).map(([name, value]) => {
    const previous = style.getPropertyValue(name)
    const priority = style.getPropertyPriority(name)
    style.setProperty(name, value)
    return { name, previous, priority }
  })
  return () => {
    for (const { name, previous, priority } of original) {
      style.setProperty(name, previous, priority)
    }
  }
}
