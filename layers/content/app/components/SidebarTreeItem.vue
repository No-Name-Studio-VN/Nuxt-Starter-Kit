<script setup lang="ts">
import type { SidebarTreeItemProps } from '#layers/content/types/sidebar-tree';
import { cn } from '~/lib/utils';

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<SidebarTreeItemProps>(), { truncate: true });

const rowClass = computed(() =>
  cn(
    'text-foreground/80 hover:text-primary flex items-center gap-2 rounded-md p-2 text-sm',
    props.to === undefined && 'w-full cursor-pointer text-left',
    props.truncate && 'h-8',
    props.active ? 'bg-primary/10 text-primary! font-medium' : 'hover:bg-muted',
    props.class,
  ),
);
</script>

<template>
  <NuxtLinkLocale v-if="props.to !== undefined" v-bind="$attrs" :to="props.to" :class="rowClass">
    <slot />
  </NuxtLinkLocale>
  <button v-else v-bind="$attrs" type="button" :class="rowClass">
    <slot />
  </button>
</template>
