---
title: HeroAlt
icon: lucide:align-left
badges:
  - value: 0.4.0
toc: false
---

## Usage

::ct-stack
  ::div{class="p-4"}
    ::ct-hero-alt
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
::ct-hero-alt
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

::ct-stack
  ::div{class="p-4"}
    ::ct-hero-alt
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
::ct-hero-alt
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
