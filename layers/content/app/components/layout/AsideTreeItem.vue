<template>
  <li>
    <!-- Folder -->
    <div v-if="link.children">
      <template v-if="folderStyle === 'group'">
        <div
          class="text-foreground/70 mt-2 flex items-center gap-2 rounded-md px-2 text-xs font-semibold outline-none"
          :class="[link.navTruncate !== false && 'h-8']"
        >
          <LayoutAsideTreeItemButton :link />
        </div>
        <LayoutAsideTree :links="link.children" :level="level" />
      </template>
      <template v-else>
        <SidebarTreeItem
          :truncate="link.navTruncate !== false"
          :aria-expanded="isOpen"
          @click="isOpen = !isOpen"
        >
          <ChevronDownIcon
            v-if="folderStyle === 'tree'"
            class="transition-transform"
            :class="[!isOpen && '-rotate-90']"
            :size="16"
          />
          <LayoutAsideTreeItemButton :link />
          <ChevronDownIcon
            v-if="folderStyle === 'default'"
            class="ml-auto transition-transform"
            :class="[!isOpen && '-rotate-90']"
            :size="16"
          />
        </SidebarTreeItem>
        <div v-show="isOpen">
          <LayoutAsideTree :links="link.children" :level="level + 1" />
        </div>
      </template>
    </div>
    <!-- Page -->
    <SidebarTreeItem
      v-else
      :to="link.path"
      :active="isActive"
      :truncate="link.navTruncate !== false"
    >
      <LayoutAsideTreeItemButton :link />
    </SidebarTreeItem>
  </li>
</template>

<script setup lang="ts">
import { ChevronDownIcon } from '@lucide/vue';
import type { ContentNavigationItem } from '@nuxt/content';
import { isContentPathWithin, normalizeContentPath } from '#layers/content/app/utils/contentPaths';

const props = defineProps<{
  link: ContentNavigationItem;
  level: number;
}>();

const { collapse, collapseLevel, folderStyle: defaultFolderStyle } = useDocsConfig().value.aside;

const collapsedMapStore = useCollapsedMapStore();
const { locale, defaultLocale } = useI18n();
const route = useRoute();
const path = computed(() => normalizeContentPath(route.path, locale.value, defaultLocale));

function defaultOpen() {
  if (isContentPathWithin(path.value, props.link.path)) return true;
  if (props.link.collapse !== undefined) return !props.link.collapse;

  return props.level < collapseLevel && !collapse;
}

const isOpen = ref(collapsedMapStore.get(props.link.path) || defaultOpen());

watch(isOpen, (v) => {
  collapsedMapStore.set(props.link.path, v);
});

const isActive = computed(() => props.link.path === path.value);

/** `sidebar` is frontmatter, so its shape is checked rather than assumed. */
const folderStyle = computed(() => {
  const sidebar = props.link.sidebar;
  if (typeof sidebar === 'object' && sidebar !== null && 'style' in sidebar) {
    const style = sidebar.style;
    if (typeof style === 'string') return style;
  }
  return defaultFolderStyle;
});
</script>
