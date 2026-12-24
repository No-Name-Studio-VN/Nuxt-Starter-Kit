<template>
  <div
    ref="aside"
    class="relative h-full [--aside-inset-y:1.5rem] [--aside-inset-right:1.5rem] md:[--aside-inset-right:1rem]"
  >
    <ScrollArea
      orientation="vertical"
      class="relative h-full overflow-hidden py-(--aside-inset-y) pr-(--aside-inset-right) text-sm"
      type="hover"
    >
      <LayoutHeaderNavMobile v-if="isMobile" class="mb-5 border-b pb-2" />
      <LayoutSearchButton
        v-if="config.search.inAside"
        :enable="config.search.enable"
        :in-aside="config.search.inAside"
        :search-style="config.search.style"
        :placeholder="config.search.placeholder"
      />
      <SidebarTreeList class="pb-3">
        <li>
          <SidebarTreeItem to="/docs/saved" :active="path === '/docs/saved'">
            <BookmarkIcon aria-hidden="true" class="size-4 self-center" />
            {{ $t('docs.saved.label') }}
            <span
              v-if="savedPaths.length"
              class="text-muted-foreground ml-auto text-xs tabular-nums"
            >
              {{ $n(savedPaths.length) }}
            </span>
          </SidebarTreeItem>
        </li>
      </SidebarTreeList>
      <SidebarTreeList
        v-if="navigationReady && config.aside.useLevel && config.aside.levelStyle === 'aside'"
        class="border-b py-0 pb-4"
      >
        <li v-for="link in navigation" :key="link.stem">
          <SidebarTreeItem
            :to="navTargetFromPath(link.path, navigation)"
            :active="isContentPathWithin(path, link.path)"
          >
            <CtIcon v-if="link.icon" :name="link.icon" class="self-center" :size="16" />
            {{ link.title }}

            <span v-for="(badge, i) in navigationBadges(link)" :key="i">
              <Badge :variant="badge.variant" :type="badge.type" :size="badge.size ?? 'sm'">
                {{ badge.value }}
              </Badge>
            </span>
          </SidebarTreeItem>
        </li>
      </SidebarTreeList>
      <LayoutNavigationSkeleton v-if="!navigationReady" :label="$t('docs.loading_navigation')" />
      <LayoutAsideTree
        v-else-if="tree"
        :links="tree"
        :level="0"
        :class="[config.aside.useLevel && config.aside.levelStyle === 'aside' ? 'pt-4' : 'pt-1']"
      />
    </ScrollArea>
    <template v-if="!isMobile">
      <motion.div
        v-for="(visible, edge) in scrollEdges"
        :key="edge"
        :data-edge="edge"
        aria-hidden="true"
        class="aside-edge-blur bg-background/90 pointer-events-none absolute inset-x-0 z-10 h-14 backdrop-blur-md"
        :initial="false"
        :animate="{ opacity: visible ? 1 : 0 }"
        :transition="{ duration: reducedMotion === 'reduce' ? 0 : 0.18, ease: 'easeOut' }"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { BookmarkIcon } from '@lucide/vue';
import { useEventListener, usePreferredReducedMotion, useResizeObserver } from '@vueuse/core';
import { useSavedDocs } from '#layers/content/app/composables/useSavedDocs';
import { motion } from 'motion-v';
import {
  navTargetFromPath,
  useContentHelpers,
} from '#layers/content/app/composables/useContentHelpers';
import { isContentPathWithin } from '#layers/content/app/utils/contentPaths';
import CtIcon from '#layers/content/app/components/content/CtIcon.vue';

const props = defineProps<{ isMobile: boolean }>();

const aside = useTemplateRef<HTMLDivElement>('aside');
const viewport = computed(() =>
  props.isMobile
    ? undefined
    : aside.value?.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]'),
);
const scrollEdges = reactive({ top: false, bottom: false });
const reducedMotion = usePreferredReducedMotion();

function updateScrollEdges() {
  const el = viewport.value;
  if (!el) return;

  const maxScrollTop = el.scrollHeight - el.clientHeight;
  const scrollTop = el.scrollTop;
  scrollEdges.top = maxScrollTop > 0 && scrollTop > 0;
  // Scroll metrics are rounded to whole pixels except scrollTop.
  scrollEdges.bottom = maxScrollTop > 0 && (scrollTop <= 0 || maxScrollTop - scrollTop > 1);
}

useEventListener(viewport, 'scroll', updateScrollEdges, { passive: true });
// Reka's content wrapper can resize without changing the viewport size.
useResizeObserver(
  () => [viewport.value, viewport.value?.querySelector<HTMLElement>(':scope > :first-child')],
  updateScrollEdges,
);

const config = useDocsConfig();
const { savedPaths } = useSavedDocs();
const { navDirFromPath } = useContentHelpers();

const { navigation, path } = useI18nDocs();
const navigationReady = computed(() => navigation.value !== null);

const tree = computed(() => {
  if (config.value.aside.useLevel) {
    const leveledPath = path.value.split('/').slice(0, 2).join('/');
    return navDirFromPath(leveledPath, navigation.value) ?? [];
  }

  return navigation.value;
});
</script>

<style scoped>
.aside-edge-blur {
  mask-image: linear-gradient(
    var(--aside-edge-direction),
    black,
    rgb(0 0 0 / 95%) 16%,
    rgb(0 0 0 / 70%) 36%,
    rgb(0 0 0 / 32%) 60%,
    rgb(0 0 0 / 8%) 82%,
    transparent
  );
}

.aside-edge-blur[data-edge='top'] {
  --aside-edge-direction: to bottom;
  top: var(--aside-inset-y);
}

.aside-edge-blur[data-edge='bottom'] {
  --aside-edge-direction: to top;
  bottom: var(--aside-inset-y);
}
</style>
