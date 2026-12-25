---
title: Tabs
description: Organize related examples into tabs with card, line, and searchable layouts or synchronized selection.
icon: lucide:table-2
badges:
  - value: Synced selection
    variant: secondary
---

## Usage

::stack
  :::div{.p-4}
    ::::tabs
      :::::div{icon="lucide:database" label="PostgreSQL"}
      ### PostgreSQL column types

      ```ts
      import { integer, pgTable } from 'drizzle-orm/pg-core';

      export const table = pgTable('table', {
        int: integer('int')
      });
      ```
      :::::

      :::::div{label="MySQL"}
      ### MySQL column types

      ```ts
      import { int, mysqlTable } from 'drizzle-orm/mysql-core';

      const table = mysqlTable('table', {
        int: int('int')
      });
      ```
      :::::

      :::::div{label="SQLite"}
      ### SQLite column types

      ```ts
      import { integer, sqliteTable } from 'drizzle-orm/sqlite-core';

      const table = sqliteTable('table', {
        id: integer('id')
      });

      // you can customize integer mode to be number, boolean, timestamp, timestamp_ms
      integer('id', { mode: 'number' });
      integer('id', { mode: 'boolean' });
      integer('id', { mode: 'timestamp_ms' });
      integer('id', { mode: 'timestamp' }); // Date
      ```
      :::::
    ::::
  :::

````mdc
::tabs
  ::div{label="PostgreSQL" icon="lucide:database"}
  ### PostgreSQL column types

  ```ts
  import { integer, pgTable } from 'drizzle-orm/pg-core';

  export const table = pgTable('table', {
    int: integer('int')
  });
  ```
  ::
  ::div{label="MySQL"}
  ### MySQL column types

  ```ts
  import { int, mysqlTable } from 'drizzle-orm/mysql-core';

  const table = mysqlTable('table', {
    int: int('int')
  });
  ```
  ::
  ::div{label="SQLite"}
  ### SQLite column types

  ```ts
  import { integer, sqliteTable } from 'drizzle-orm/sqlite-core';

  const table = sqliteTable('table', {
    id: integer('id')
  });

  // you can customize integer mode to be number, boolean, timestamp, timestamp_ms
  integer('id', { mode: 'number' });
  integer('id', { mode: 'boolean' });
  integer('id', { mode: 'timestamp_ms' });
  integer('id', { mode: 'timestamp' }); // Date
  ```
  ::
::
````
::

### Card Style

::stack
  :::div{.p-4}
    ::::tabs{variant="card"}
      :::::div{label="Card Tab"}
      ### This is a card-style tab
      :::::

      :::::div{icon="lucide:atom" label="Tab 2"}
      This is Tab #2
      :::::

    ```ts [Code Tab]
    console.log('Hello World!');
    ```
    ::::
  :::

````mdc
::tabs{variant="card"}
  ::div{label="Card Tab"}
  ### This is a card-style tab
  ::
  ::div{label="Tab 2" icon="lucide:atom"}
  This is Tab #2
  ::
  ```ts [Code Tab]
  console.log('Hello World!');
  ```
::
````
::

### Line Style

::stack
  :::div{.p-4}
    ::::tabs{variant="line"}
      :::::div
      ---
      class: border flex min-h-[200px] w-full justify-center p-10 items-center
        rounded-lg shadow-xs
      label: Preview
      ---
        ::::::badge
        Badge
        ::::::
      :::::

      :::::div{label="Code"}
      ```tsx
      import { Badge } from "@/components/ui/badge"

      export function BadgeDemo() {
        return <Badge>Badge</Badge>
      }
      ```
      :::::
    ::::
  :::

````mdc
::tabs{variant="line"}
  ::div{label="Preview" class="border flex min-h-[200px] w-full justify-center p-10 items-center rounded-lg shadow-xs"}
    :badge[Badge]
  ::
  ::div{label="Code"}
    ```tsx
    import { Badge } from "@/components/ui/badge"

    export function BadgeDemo() {
      return <Badge>Badge</Badge>
    }
    ```
  ::
::
````
::

### Combobox Style

::stack
  :::div{.p-4}
    ::::tabs
    ---
    search-empty: No database found.
    search-placeholder: Search database...
    variant: combobox
    ---
      :::::div{label="PostgreSQL"}
      ### PostgreSQL column types

      ```ts
      import { integer, pgTable } from 'drizzle-orm/pg-core';

      export const table = pgTable('table', {
        int: integer('int')
      });
      ```
      :::::

      :::::div{label="MySQL"}
      ### MySQL column types

      ```ts
      import { int, mysqlTable } from 'drizzle-orm/mysql-core';

      const table = mysqlTable('table', {
        int: int('int')
      });
      ```
      :::::

      :::::div{label="SQLite"}
      ### SQLite column types

      ```ts
      import { integer, sqliteTable } from 'drizzle-orm/sqlite-core';

      const table = sqliteTable('table', {
        id: integer('id')
      });

      // you can customize integer mode to be number, boolean, timestamp, timestamp_ms
      integer('id', { mode: 'number' });
      integer('id', { mode: 'boolean' });
      integer('id', { mode: 'timestamp_ms' });
      integer('id', { mode: 'timestamp' }); // Date
      ```
      :::::
    ::::
  :::

````mdc
::tabs{variant="combobox" search-placeholder="Search database..." search-empty="No database found."}
  ::div{label="PostgreSQL"}
  ### PostgreSQL column types

  ```ts
  import { integer, pgTable } from 'drizzle-orm/pg-core';

  export const table = pgTable('table', {
    int: integer('int')
  });
  ```
  ::
  ::div{label="MySQL"}
  ### MySQL column types

  ```ts
  import { int, mysqlTable } from 'drizzle-orm/mysql-core';

  const table = mysqlTable('table', {
    int: int('int')
  });
  ```
  ::
  ::div{label="SQLite"}
  ### SQLite column types

  ```ts
  import { integer, sqliteTable } from 'drizzle-orm/sqlite-core';

  const table = sqliteTable('table', {
    id: integer('id')
  });

  // you can customize integer mode to be number, boolean, timestamp, timestamp_ms
  integer('id', { mode: 'number' });
  integer('id', { mode: 'boolean' });
  integer('id', { mode: 'timestamp_ms' });
  integer('id', { mode: 'timestamp' }); // Date
  ```
  ::
::
````
::

### Synced Tabs

:read-more{to="/docs/components/docs/pm"}

::stack
  :::div{.p-4.md:p-8}
  #### Scope 1

    ::::tabs{sync="your-scope-name" variant="card"}
      :::::div{label="Card Tab"}
      ### This is a card-style tab
      :::::

    ```ts [Code Tab]
    console.log('Hello World!');
    ```
    ::::

    ::::tabs{sync="your-scope-name" variant="card"}
      :::::div{label="Card Tab"}
      ### This is a card-style tab
      :::::

      :::::div{icon="lucide:atom" label="Tab 2"}
      This is Tab #2
      :::::

    ```ts [Code Tab]
    console.log('Hello World!');
    ```
    ::::

  #### Scope 2

    ::::tabs{sync="scope2" variant="line"}
      :::::div{label="Card Tab"}
      ### This is a card-style tab
      :::::

      :::::div{icon="lucide:atom" label="Tab 2"}
      This is Tab #2
      :::::

    ```ts [Code Tab]
    console.log('Hello World!');
    ```
    ::::

    ::::tabs{sync="scope2" variant="separate"}
      :::::div{label="Card Tab"}
      ### This is a card-style tab
      :::::

      :::::div{icon="lucide:atom" label="Tab 2"}
      This is Tab #2
      :::::

    ```ts [Code Tab]
    console.log('Hello World!');
    ```
    ::::
  :::

````mdc
#### Scope 1
::tabs{variant="card" sync="your-scope-name"}
  ::div{label="Card Tab"}
  ### This is a card-style tab
  ::
  ```ts [Code Tab]
  console.log('Hello World!');
  ```
::
::tabs{variant="card" sync="your-scope-name"}
  ::div{label="Card Tab"}
  ### This is a card-style tab
  ::
  ::div{label="Tab 2" icon="lucide:atom"}
  This is Tab #2
  ::
  ```ts [Code Tab]
  console.log('Hello World!');
  ```
::

#### Scope 2
::tabs{variant="line" sync="scope2"}
  ::div{label="Card Tab"}
  ### This is a card-style tab
  ::
  ::div{label="Tab 2" icon="lucide:atom"}
  This is Tab #2
  ::
  ```ts [Code Tab]
  console.log('Hello World!');
  ```
::
::tabs{variant="separate" sync="scope2"}
  ::div{label="Card Tab"}
  ### This is a card-style tab
  ::
  ::div{label="Tab 2" icon="lucide:atom"}
  This is Tab #2
  ::
  ```ts [Code Tab]
  console.log('Hello World!');
  ```
::
````
::

## Props

::field-group
:field{default-value="'separate'" name="variant" type="'separate' | 'card' | 'line' | 'combobox'"}

:field{default-value="true" name="padded" type="boolean"}

  :::field{default-value="false" name="disableSearch" type="boolean"}
  For combobox variant
  :::

  :::field
  ---
  default-value: "'Search Tab...'"
  name: searchPlaceholder
  type: string
  ---
  For combobox variant
  :::

  :::field{default-value="'No tab found.'" name="searchEmpty" type="string"}
  For combobox variant
  :::

  :::field{name="sync" type="string"}
  Sync scope
  :::
::
