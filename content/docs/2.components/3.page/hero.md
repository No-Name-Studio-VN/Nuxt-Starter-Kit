---
title: Hero
description: Introduce a page with a centered headline, description, and action links.
icon: lucide:align-center
---

## Usage

::stack
  ::div{class="p-4"}
    ::hero
    ---
    announcement:
      title: 'Release v1.0.0'
      icon: 'lucide:party-popper'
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
    Effortless and Beautiful :br Docs Template.

    #description
    Beautifully designed Nuxt Content template with shadcn-vue. :br Customizable. Compatible. Open Source.
    ::
  ::
  ```mdc
  ::hero
  ---
  announcement:
    title: 'Release v1.0.0'
    icon: 'lucide:party-popper'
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
  Effortless and Beautiful :br Docs Template.

  #description
  Beautifully designed Nuxt Content template with shadcn-vue. :br Customizable. Compatible. Open Source.
  ::
  ```
::
