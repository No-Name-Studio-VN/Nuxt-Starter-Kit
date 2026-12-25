---
title: Button Link
description: Give a link the appearance of a button, with optional leading and trailing icons.
icon: lucide:external-link
---

## Usage

::stack
  ::div{class="p-3 flex gap-4"}
  ::button-link{right-icon="lucide:arrow-up-right" to="/docs/getting-started/introduction" target="_blank"}
    Get Started
  ::
  ::button-link{left-icon="brand:github" variant="outline" to="https://github.com/No-Name-Studio-VN/Homepage" target="_blank"}
    GitHub
  ::
  ::button-link{left-icon="lucide:ghost" variant="ghost" href="https://github.com/No-Name-Studio-VN/Homepage" blank}
    Ghost
  ::
  ::
  ```mdc
  ::button-link{right-icon="lucide:arrow-up-right" to="/docs/getting-started/introduction" target="_blank"}
    Get Started
  ::
  ::button-link{left-icon="brand:github" variant="outline" to="https://github.com/No-Name-Studio-VN/Homepage" target="_blank"}
    GitHub
  ::
  ::button-link{left-icon="lucide:ghost" variant="ghost" href="https://github.com/No-Name-Studio-VN/Homepage" blank}
    Ghost
  ::
  ```
::

## Props

::field-group
  :field{name="variant" type="'default' | 'secondary' | 'link' | 'destructive' | 'outline' | 'ghost'" default-value="'default'"}
  :field{name="size" type="'default' | 'icon' | 'sm' | 'xs' | 'lg'" default-value="'default'"}
  :field{name="leftIcon" type="string"}[Icon on the left]
  :field{name="rightIcon" type="string"}[Icon on the right]
  :field{name="to" type="string"}[Link URL]
  :field{name="href" type="string"}[Alias to `to`]
  :field{name="target" type="Target"}[A `target` attribute value to apply on the link]
  :field{name="blank" type="boolean"}[Alias to `target='_blank'`]
::
