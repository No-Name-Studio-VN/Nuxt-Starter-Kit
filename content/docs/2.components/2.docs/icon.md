---
title: Icon
description: Render Lucide and brand icons, file types, emoji, and image URLs from one component.
icon: lucide:star
---

::alert
---
target: _blank
to: https://lucide.dev/guide/packages/@lucide/vue
---
The icon component uses **Lucide Vue** for interface icons and a curated set of **Simple Icons** for brand marks.
::

## Overview

`icon` is a smart icon component that automatically detects and renders the correct element based on the `name` prop:

| Input type            | Example                   | Renders                         |
| --------------------- | ------------------------- | ------------------------------- |
| Empty / undefined     | —                         | Default fallback (`CircleHelp`) |
| Vue Component         | `:name="MyIcon"`          | `<component :is>`               |
| Brand icon            | `name="brand:github"`     | SVG filled with `currentColor` |
| Emoji                 | `name="🚀"`               | `<span>` with font-size         |
| Image URL or path     | `name="/favicon.svg"`        | `<NuxtImg>` with lazy loading   |
| File extension / name | `name="js"`, `name="vue"` | Matched icon via `useFileIcon`  |
| Lucide icon string    | `name="lucide:box"`       | Resolved Lucide component       |
| Unresolved string     | `name="unknown"`          | Default fallback (`CircleHelp`) |

## Usage

### Lucide Icons

Pass a Lucide icon name using the `lucide:` prefix or just the kebab-case name directly.

::stack
  :::div{.p-4}
  **Lucide**

    ::::div{.space-x-2}
    :icon{name="lucide:box"}

    :icon{name="lucide:star"}

    :icon{name="lucide:heart"}

    :icon{name="arrow-right"}
    ::::
  :::

```mdc
:icon{name="lucide:box"}
:icon{name="lucide:star"}
:icon{name="lucide:heart"}
:icon{name="arrow-right"}
```
::

### Brand Icons

Use `brand:<slug>` for a registered brand. The icon inherits the surrounding text color. The kit registers Bun, Discord, Facebook, GitHub, Google, npm, pnpm, X, and Yarn. Unregistered slugs use the default `CircleHelp` fallback.

::stack
  :::div{.p-4}
    :icon{name="brand:github"}
    :icon{name="brand:x"}
    :icon{name="brand:pnpm"}
  :::

```mdc
:icon{name="brand:github"}
:icon{name="brand:x"}
:icon{name="brand:pnpm"}
```
::

To register another brand, find it in [Simple Icons](https://simpleicons.org/), add its named import to `app/lib/brand-icons.ts`, and add a `[slug, icon.path]` entry to `brandIcons`. For example, import `siNuxt` and add `['nuxt', siNuxt.path]` to use `brand:nuxt`. For official multicolor artwork, use a local SVG image path instead.

### File-Type Icons

Pass a file extension or known filename to automatically resolve a technology icon (e.g. TypeScript, Vue, Python).

::stack
  :::div{.p-4}
  **File Types**

    ::::div{.space-x-2}
    :icon{name="js"}

    :icon{name="vue"}

    :icon{name="ts"}

    :icon{name="py"}

    :icon{name="css"}
    ::::
  :::

```mdc
:icon{name="js"}
:icon{name="vue"}
:icon{name="ts"}
:icon{name="py"}
:icon{name="css"}
```
::

### Emojis

Pass an emoji string directly. Use the `:size` prop to control the font size.

::stack
  :::div{.p-4}
  **Emojis**

    ::::div{.space-x-2}
    :icon{name="😍"}

    :icon{name="🚀"}

      :::::icon{:size='30' name="🎉"}
      :::::
    ::::
  :::

```mdc
:icon{name="😍"}
:icon{name="🚀"}
:icon{name="🎉" :size="30"}
```
::

### Images (URL or Path)

Pass an image URL or local path. The component renders a `<NuxtImg>` with lazy loading and explicit `width`/`height` for better performance.

::stack
  :::div{.p-4}
  **URL**

    ::::div{.space-x-2}
    :icon{name="/favicon.svg"}

      :::::icon{:size='40' name="https://vueuse.org/favicon.svg"}
      :::::
    ::::
  :::

```mdc
:icon{name="/favicon.svg"}
:icon{name="https://vueuse.org/favicon.svg" :size="40"}
```
::

### Default Fallback

When no `name` is provided or the name cannot be resolved, a default `CircleHelp` icon is rendered.

::stack
  :::div{.p-4}
  **Fallback**

    ::::div{.space-x-2}
    :icon

    :icon{name="unknown-icon-name"}
    ::::
  :::

```mdc
:icon{}
:icon{name="unknown-icon-name"}
```
::

## Props

::field-group
  :::field{name="name" type="string | Component"}
  Lucide or registered brand name, emoji, image URL, file extension, or a Vue component. Falls back to `CircleHelp` when empty or unresolved.
  :::

  :::field{default-value="16" name="size" type="number"}
  Icon size in pixels. Controls `width`/`height` for images and brand icons, and the `size` prop for Lucide icons.
  :::

  :::field{name="class" type="string"}
  Additional CSS classes to apply to the rendered element.
  :::
::

## Resolution Order

The component resolves the `name` prop in the following priority:

1. **Empty** → renders the default `CircleHelp` icon.
2. **Vue Component** → renders the component directly via `<component :is>`.
3. **Brand name** → looks up the slug after `brand:` and renders its SVG path, or falls back to `CircleHelp` if unregistered.
4. **Emoji** → renders inside a `<span>` with matching font size.
5. **Image** → renders via `<NuxtImg>` with `lazy` loading, explicit `width` and `height`.
6. **File-type match** → resolves via `useFileIcon` (supports extensions like `js`, `vue`, `ts`, `py`, and known filenames like `package.json`).
7. **Lucide icon** → converts the name to PascalCase and looks up the Lucide icon registry.
8. **Unresolved** → falls back to the default `CircleHelp` icon.
