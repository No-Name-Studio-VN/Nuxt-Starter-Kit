<template>
  <SidebarTreeList :level="level">
    <template v-for="link in links" :key="link.path">
      <LayoutAsideTreeItem :link="link" :level="level" />
    </template>
  </SidebarTreeList>
</template>

<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content';

defineProps<{
  links: ContentNavigationItem[];
  level: number;
}>();
</script>
