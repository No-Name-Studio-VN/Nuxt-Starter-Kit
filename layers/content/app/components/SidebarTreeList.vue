<script setup lang="ts">
import type { SidebarTreeListProps } from '#layers/content/types/sidebar-tree';
import { cn } from '~/lib/utils';

const props = withDefaults(defineProps<SidebarTreeListProps>(), { level: 0 });
</script>

<template>
  <ul
    :class="
      cn('flex flex-col gap-1 py-1', props.level > 0 && 'ml-3.5 border-l pl-2.5', props.class)
    "
  >
    <slot />
  </ul>
</template>
