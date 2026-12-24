<template>
  <div class="docs-layout">
    <LayoutBanner v-if="config.banner.enable" />
    <LayoutHeader ref="header" />
    <!--
      Keep <slot /> at one fixed position. Moving it between v-if branches remounts
      <NuxtPage> while its Suspense is still resolving the next route.
    -->
    <div
      class="min-h-screen"
      :style="{ '--docs-header-height': headerHeight ? `${headerHeight}px` : undefined }"
    >
      <div
        :class="
          showShell && [
            'flex-1 items-start px-4 md:grid md:gap-6 md:px-8 lg:gap-10',
            config.main.padded && 'container docs-container',
            showAside && 'md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[240px_minmax(0,1fr)]',
          ]
        "
      >
        <aside
          v-if="showAside"
          class="fixed z-30 -ml-2 hidden w-full shrink-0 overflow-y-auto top-25.5 md:sticky md:block"
          :class="[
            config.aside.useLevel && config.aside.levelStyle === 'aside'
              ? 'h-[calc(100vh-3.5rem)] md:top-15.25'
              : 'h-[calc(100vh-6rem)] md:top-25.25',
          ]"
        >
          <LayoutAside :is-mobile="false" />
        </aside>
        <slot />
      </div>
    </div>
    <BackToTop />
    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core';
import LayoutHeader from '#layers/content/app/components/layout/Header.vue';
import {
  useDocsNavigation,
  useDocsPageContent,
  usePageData,
} from '#layers/content/app/composables/usePageData';

const route = useRoute();
const routeBaseName = useRouteBaseName();
const baseRouteName = computed(() => routeBaseName(route));
const { page, navigation } = usePageData();

// Seed page flags before the shell renders: the page's own fetch runs too late on
// SSR, and the sidebar/fullpage columns would change on hydration. This runs once
// per layout mount; on client navigation each page publishes its own content.
// Do not watch the route here: refetching from the layout swaps the shared page
// while <NuxtPage> is mid-transition and crashes the renderer.
const pageRequest =
  baseRouteName.value === 'docs-saved' ? undefined : useDocsPageContent(route.path);
const navigationRequest = useDocsNavigation();
// Resolve navigation in the layout too, so server and hydration can render the same tree.
const [initialPage, { data: navData }] = await Promise.all([pageRequest, navigationRequest]);
page.value = initialPage?.data.value?.page ?? null;
watch(
  navData,
  (value) => {
    navigation.value = value ?? [];
  },
  { immediate: true },
);

const header = useTemplateRef<InstanceType<typeof LayoutHeader>>('header');
const { height: headerHeight } = useElementSize(header, undefined, { box: 'border-box' });

const config = useDocsConfig();

const showShell = computed(() => !page.value?.fullpage && baseRouteName.value !== 'index');
const showAside = computed(() => showShell.value && (page.value?.aside ?? true));
</script>

<style scoped>
@media (width >= 64rem) {
  .docs-layout :deep(.docs-container) {
    max-width: 1600px;
    padding-inline: clamp(2rem, 3vw, 3rem);
  }

  .docs-layout
    :deep(
      :is(.docs-content, .docs-content .docs-section-flow)
        > p:not(:has(img, picture, svg, video, iframe, canvas))
    ) {
    max-inline-size: 78ch;
  }
}
</style>
