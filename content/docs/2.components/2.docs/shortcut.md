---
title: Shortcut
description: Display a keyboard shortcut as a sequence of key labels.
icon: lucide:keyboard
---

## Usage

::stack
  ::div{class="p-4"}
    :shortcut{value="meta"} :shortcut{value="K"} :br
    :shortcut{value="xs" size="xs"} :shortcut{value="sm"} :shortcut{value="md" size="md"}
  ::
  ```mdc
  :shortcut{value="meta"} :shortcut{value="K"}

  :shortcut{value="xs" size="xs"} :shortcut{value="sm"} :shortcut{value="md" size="md"}
  ```
::

You can put `meta` in the `value` field to automatically display either :shortcut{value="⌘"} or :shortcut{value="Ctrl"} based on the platform.

## Props

::field-group
  :field{name="value" type="string"}[Text in the shortcut]
  :field{name="size" type="'xs' | 'sm' | 'md'" default-value="'sm'"}
::
