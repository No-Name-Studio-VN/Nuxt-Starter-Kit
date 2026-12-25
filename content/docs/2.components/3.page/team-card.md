---
title: Team Card
icon: lucide:users
description: Present a team member with an avatar, role, biography, and profile links.
---

::stack
  ::div{class="p-4"}
    ::team-card-group
      ::team-card
      ---
      avatar: https://www.github.com/No-Name-Studio-VN.png
      name: No Name Studio
      title: Author of Nuxt Starter Kit
      links:
        - icon: brand:github
          to: https://github.com/No-Name-Studio-VN
        - icon: brand:x
          to: https://x.com/ZTL_UwU
        - icon: lucide:coffee
          to: https://ko-fi.com/ztl_uwu
      ---
      ::

      ::team-card
      ---
      center: false
      avatar: https://www.github.com/No-Name-Studio-VN.png
      name: No Name Studio
      title: Author of Nuxt Starter Kit
      links:
        - icon: brand:github
          to: https://github.com/No-Name-Studio-VN
        - icon: brand:x
          to: https://x.com/ZTL_UwU
        - icon: lucide:coffee
          to: https://ko-fi.com/ztl_uwu
      ---
      ::
    ::
  ::
  ```mdc
  ::team-card-group
    ::team-card
    ---
    avatar: https://www.github.com/No-Name-Studio-VN.png
    name: No Name Studio
    title: Author of Nuxt Starter Kit
    links:
      - icon: brand:github
        to: https://github.com/No-Name-Studio-VN
      - icon: brand:x
        to: https://x.com/ZTL_UwU
      - icon: lucide:coffee
        to: https://ko-fi.com/ztl_uwu
    ---
    ::

    ::team-card
    ---
    center: false
    avatar: https://www.github.com/No-Name-Studio-VN.png
    name: No Name Studio
    title: Author of Nuxt Starter Kit
    links:
      - icon: brand:github
        to: https://github.com/No-Name-Studio-VN
      - icon: brand:x
        to: https://x.com/ZTL_UwU
      - icon: lucide:coffee
        to: https://ko-fi.com/ztl_uwu
    ---
    ::
  ::
  ```
::
