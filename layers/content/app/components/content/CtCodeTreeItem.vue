<template>
  <li>
    <div v-if="tree.children">
      <SidebarTreeItem
        class="select-none font-medium transition-colors"
        :aria-expanded="isOpen"
        @click="isOpen = !isOpen"
      >
        <ChevronDownIcon
          class="transition-transform duration-200"
          :class="[!isOpen && '-rotate-90']"
          :size="16"
        />
        <CtIcon :name="tree.icon" class="min-w-4 max-w-5.5" />

        <span class="truncate">{{ tree.title }}</span>
      </SidebarTreeItem>

      <div v-show="isOpen">
        <CtCodeTreeRoot
          :id="id"
          :relaxed="relaxed"
          :tree="tree.children"
          :level="level + 1"
          :default-value="defaultValue"
        />
      </div>
    </div>

    <SidebarTreeItem
      v-else
      class="transition-colors"
      :active="state === tree.path"
      @click="state = tree.path || defaultValue"
    >
      <CtIcon :name="tree.icon" class="min-w-4 max-w-5.5" />

      <span class="truncate">{{ tree.title }}</span>
    </SidebarTreeItem>
  </li>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { FileTreeItem } from '#layers/content/types';
import { ChevronDownIcon } from '@lucide/vue';
import CtIcon from './CtIcon.vue';

const props = defineProps<{
  tree: FileTreeItem;
  level: number;
  relaxed: boolean;
  id: string;
  defaultValue: string;
}>();

const isOpen = ref(true);

const codeTreeStore = useCodeTreeStore();
// Assuming getState returns a writable ref or reactive property
const state = codeTreeStore.getState(props.id, props.defaultValue);
</script>
