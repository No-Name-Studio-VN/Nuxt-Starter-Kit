---
title: HeroAlt
description: Build a split hero with an announcement, actions, and a visual on either side.
icon: lucide:align-left
toc: false
---

## Usage

::stack
  ::div{class="p-4"}
    ::hero-alt
    ---
    announcement:
      title: 'Introducing Charts'
      icon: 'lucide:pie-chart'
      to: /docs/getting-started/introduction
    actions:
      - name: Get Started
        to: /docs/getting-started/introduction
      - name: GitHub
        variant: ghost
        to: https://github.com/No-Name-Studio-VN/Homepage
        leftIcon: 'brand:github'
    ---

    #title
    Build your component library

    #description
    Beautifully designed components that you can copy and paste into your apps.
    ::
  ::
```mdc
::hero-alt
---
announcement:
  title: 'Introducing Charts'
  icon: 'lucide:pie-chart'
  to: /docs/getting-started/introduction
actions:
  - name: Get Started
    to: /docs/getting-started/introduction
  - name: GitHub
    variant: outline
    to: https://github.com/No-Name-Studio-VN/Homepage
    leftIcon: 'brand:github'
---

#title
Build your component library

#description
Beautifully designed components that you can copy and paste into your apps.
::
```
::

### Right

::stack
  ::div{class="p-4"}
    ::hero-alt
    ---
    announcement:
      title: 'Introducing Charts'
      icon: 'lucide:pie-chart'
      to: /docs/getting-started/introduction
    actions:
      - name: Get Started
        to: /docs/getting-started/introduction
      - name: GitHub
        variant: ghost
        to: https://github.com/No-Name-Studio-VN/Homepage
        leftIcon: 'brand:github'
    mobileRight: 'top' # 'top' | 'bottom'
    ---

    #title
    Build your component library

    #description
    Beautifully designed components that you can copy and paste into your apps.

    #right
    ![logo](/favicon.svg)
    ::
  ::
```mdc
::hero-alt
---
announcement:
  title: 'Introducing Charts'
  icon: 'lucide:pie-chart'
  to: /docs/getting-started/introduction
actions:
  - name: Get Started
    to: /docs/getting-started/introduction
  - name: GitHub
    variant: ghost
    to: https://github.com/No-Name-Studio-VN/Homepage
    leftIcon: 'brand:github'
mobileRight: 'top' # 'top' | 'bottom'
---

#title
Build your component library

#description
Beautifully designed components that you can copy and paste into your apps.

#right
![logo](/favicon.svg)
::
```
::
