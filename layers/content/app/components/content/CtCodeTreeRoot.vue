<template>
  <SidebarTreeList :level="level">
    <template v-for="link in tree" :key="link.path">
      <CtCodeTreeItem :id :default-value :relaxed :tree="link" :level="level" />
    </template>
  </SidebarTreeList>
</template>

<script setup lang="ts">
import type { FileTreeItem } from '#layers/content/types';

withDefaults(
  defineProps<{
    tree: FileTreeItem[];
    level: number;
    relaxed?: boolean;
    id: string;
    defaultValue: string;
  }>(),
  {
    relaxed: false,
  },
);
</script>
