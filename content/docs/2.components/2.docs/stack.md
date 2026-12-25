---
title: Stack
description: Combine a rendered example, its source, and related commands in one frame.
icon: lucide:rows-3
---

## Usage

::stack
  ::div{class="p-4 md:p-8"}
    ::stack
      ::div{class="p-6 text-3xl font-bold"}
      ✨ Nuxt Starter Kit
      ::

      ```mdc
      ---
      title: Installation
      description: How to install Nuxt Starter Kit in your app.
      icon: lucide:play
      ---

      ## Using the starter template
      ```

      :pm-x{command="nuxi@latest init <project-name> -t github:No-Name-Studio-VN/Nuxt-Starter-Kit"}

      :read-more{title="Installation" to="/docs/getting-started/installation"}

      ::card
      ---
      title: Components
      icon: lucide:box
      ---
      See MDC components provided by **Nuxt Starter Kit**.
      ::
    ::
  ::

  ```mdc
  ::stack
    ::div{class="p-6 text-3xl font-bold"}
    ✨ Nuxt Starter Kit
    ::

    ```mdc
    ---
    title: Installation
    description: How to install Nuxt Starter Kit in your app.
    icon: lucide:play
    ---

    ## Using the starter template
    ```

    :pm-x{command="nuxi@latest init <project-name> -t github:No-Name-Studio-VN/Nuxt-Starter-Kit"}

    :read-more{title="Installation" to="/docs/getting-started/installation"}

    ::card
    ---
    title: Components
    icon: lucide:box
    ---
    See MDC components provided by **Nuxt Starter Kit**.
    ::
  ::
  ```
::

Stackable components:

- `div`
- Code Blocks
- `alert`
- `callout`
- `read-more`
- `code-group`
- `code-tree`
- `card`
- `tabs`
- `pm-install`
- `pm-run`
- `pm-x`
