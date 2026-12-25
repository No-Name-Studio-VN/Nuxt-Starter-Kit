---
title: Card
description: Present a linked resource or feature with a title, description, and optional icon or image.
icon: lucide:box
badges:
  - value: Images and links
    variant: outline
---

## Usage

::stack
  ::div{class="p-4"}
  ::card
  ---
  icon: lucide:box
  ---

  #title
  Card Title

  #description
  Description

  #content
  Beautifully designed **Nuxt Content** template with **shadcn-vue**. _Customizable. Compatible. Open Source._

  #footer
  Footer
  ::
  ::
  ```mdc
  ::card
  ---
  icon: lucide:box
  ---

  #title
  Card Title

  #description
  Description

  #content
  Beautifully designed **Nuxt Content** template with **shadcn-vue**. _Customizable. Compatible. Open Source._

  #footer
  Footer
  ::
  ```
::

### Link

::stack
  ::div{class="p-4"}
  ::card
  ---
  to: https://github.com/No-Name-Studio-VN/Homepage
  target: _blank
  # showLinkIcon: false
  ---

  #title
  Link Card

  #content
  Beautifully designed **Nuxt Content** template with **shadcn-vue**. _Customizable. Compatible. Open Source._
  ::
  ::
  ```mdc
  ::card
  ---
  to: https://github.com/No-Name-Studio-VN/Homepage
  target: _blank
  # showLinkIcon: false
  ---

  #title
  Link Card

  #content
  Beautifully designed **Nuxt Content** template with **shadcn-vue**. _Customizable. Compatible. Open Source._
  ::
  ```
::

### Horizontal

::stack
  ::div{class="p-4"}
  ::card
  ---
  icon: 'lucide:fold-horizontal'
  icon-size: 26
  horizontal: true
  ---

  #title
  Horizontal Card

  #description
  Beautifully designed **Nuxt Content** template with **shadcn-vue**. _Customizable. Compatible. Open Source._
  ::
  ::
  ```mdc
  ::card
  ---
  icon: 'lucide:fold-horizontal'
  icon-size: 26
  horizontal: true
  ---

  #title
  Horizontal Card

  #description
  Beautifully designed **Nuxt Content** template with **shadcn-vue**. _Customizable. Compatible. Open Source._
  ::
  ```
::

### Image

Place a Markdown image in the card body when it needs alternative text. The `img` prop renders a header image but does not expose an alt-text option.

::stack
  ::div{class="p-4"}
  ::card
  #title
  Sunset at the Grand Canyon

  #content
  ![Orange sunset light on Grand Canyon ridges under dark clouds](/images/docs/examples/grand-canyon-sunset.jpg)

  View from Yavapai Point. Photo by M. Quinn / National Park Service.
  ::
  ::
  ```mdc
  ::card
  #title
  Sunset at the Grand Canyon

  #content
  ![Orange sunset light on Grand Canyon ridges under dark clouds](/images/docs/examples/grand-canyon-sunset.jpg)

  View from Yavapai Point. Photo by M. Quinn / National Park Service.
  ::
  ```
::

## Props

::field-group
  :field{name="title" type="string"}[Card title]
  :field{name="description" type="string"}[Card description]
  :field{name="content" type="string"}[Card content]
  :field{name="footer" type="string"}[Card footer]
  :field{name="icon" type="string"}[Card icon]
  :field{name="horizontal" type="boolean" default-value="false"}
  :field{name="to" type="string"}[Link URL]
  :field{name="target" type="Target"}[A `target` attribute value to apply on the link]
  :field{name="iconSize" type="number" default-value="24"}
  :field{name="img" type="string"}[Image URL]
  :field{name="showLinkIcon" type="boolean" default-value="true"}[Whether to show the link indicator :icon{name="lucide:arrow-up-right"}]
::
