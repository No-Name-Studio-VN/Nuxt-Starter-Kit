---
title: File Tree
description: Show a project directory, customize file icons, or mark added and removed entries.
icon: lucide:folder-tree
badges:
  - value: Diff support
    variant: outline
---

## Usage

::stack
  :::div{.p-4}
    ::::file-tree
    ---
    tree:
      - app:
          - components:
              - Header.vue
              - Footer.vue
          - composables:
              - useErrorHandler.ts
          - ^app.vue^
      - docs:
          - index.md
    ---
    ::::
  :::

```mdc
::file-tree
---
tree:
  - app:
    - components:
      - Header.vue
      - Footer.vue
    - composables:
      - useErrorHandler.ts
    - ^app.vue^ # This is highlighted
  - docs:
    - index.md
---
::
```
::

### Customizations

::stack
  :::div{.p-4}
    ::::file-tree
    ---
    autoSlash: false
    showArrow: true
    tree:
      - components:
          - layout:
              - Header.vue
              - Footer.vue
              - ...
          - content:
              - Accordion.vue
              - Alert.vue
              - ProseCode.vue
              - ...
    icon: lucide:folder-tree
    title: File Tree Title
    ---
    ::::
  :::

```mdc
::file-tree
---
title: File Tree Title
icon: lucide:folder-tree
autoSlash: false   # Whether to add a slash after every folder automatically
showArrow: true    # Whether to show the collapse arrow
tree:
  - components:
    - layout:
      - Header.vue
      - Footer.vue
      - ...
    - content:
      - Accordion.vue
      - Alert.vue
      - ProseCode.vue
      - ...
---
::
```
::

### Disable Icons

::stack
  :::div{.p-4}
    ::::file-tree
    ---
    showIcon: false
    tree:
      - app:
          - components:
              - Header.vue
              - Footer.vue
          - composables:
              - useErrorHandler.ts
          - ^app.vue^
      - docs:
          - index.md
    ---
    ::::
  :::

```mdc
::file-tree
---
showIcon: false
tree:
  - app:
    - components:
      - Header.vue
      - Footer.vue
    - composables:
      - useErrorHandler.ts
    - ^app.vue^
  - docs:
    - index.md
---
::
```
::

### Diff

::stack
  :::div{.p-4}
    ::::file-tree
    ---
    showIcon: false
    tree:
      - app:
          - + components:
              - Header.vue
              - "- Footer.vue"
          - composables:
              - useErrorHandler.ts
          - ^app.vue^
      - docs:
          - index.md
    ---
    ::::
  :::

```mdc
::file-tree
---
showIcon: false
tree:
  - app:
    - + components:
      - Header.vue
      - "- Footer.vue"
    - composables:
      - useErrorHandler.ts
    - ^app.vue^
  - docs:
    - index.md
---
::
```
::

## Props

::field-group
  :::field{name="tree"}
  The file tree
  :::

  :::field{name="title" type="string"}
  File tree title
  :::

  :::field{name="icon" type="string"}
  File tree title icon
  :::

  :::field{default-value="true" name="autoSlash" type="boolean"}
  Whether to add a slash after every folder automatically
  :::

  :::field{default-value="false" name="showArrow" type="boolean"}
  Whether to show the collapse arrow
  :::

  :::field{default-value="true" name="showIcon" type="boolean"}
  Whether to show file & folder icons
  :::
::
