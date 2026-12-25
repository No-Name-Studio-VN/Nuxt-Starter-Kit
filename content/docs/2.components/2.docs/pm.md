---
title: Package Manager
icon: lucide:package
description: Show install, script, and executable commands for the reader’s preferred package manager.
installCommand:
  kind: install
  name: nuxt
---

## Usage

The package managers shown can be configured in [`main.pm`](/docs/api/configuration/shadcn-docs#main).

### Install

::stack
  ::div{class="p-4"}
    :pm-install{name="nuxt"}
    :pm-install{name="nuxt" save-dev}
    :pm-install
    :pm-install{name="-g nuxi@latest"}
  ::
  ```mdc
  :pm-install{name="nuxt"}
  :pm-install{name="nuxt" save-dev}
  :pm-install
  :pm-install{name="-g nuxi@latest"}
  ```
::

### Run

::stack
  ::div{class="p-4"}
    :pm-run{script="dev"}
    :pm-run{script="build --watch -o"}
  ::
  ```mdc
  :pm-run{script="dev"}
  :pm-run{script="build --watch -o"}
  ```
::

### X

::stack
  ::div{class="p-4"}
  :pm-x{command="nuxi@latest init <project-name>"}
  ::
  ```mdc
  :pm-x{command="nuxi@latest init <project-name>"}
  ```
::

### No Sync

::stack
  ::div{class="p-4"}
    :pm-x{command="nuxi@latest init <project-name>" no-sync}
  ::
  ```mdc
  :pm-x{command="nuxi@latest init <project-name>" no-sync}
  ```
::
