<template>
  <div class="docs-layout">
    <LayoutBanner v-if="config.banner.enable" />
    <div ref="header" class="sticky top-0 z-40">
      <SiteHeader in-flow>
        <template #navigation>
          <HeaderNav :nav="config.header.nav" class="hidden lg:flex" />
        </template>
        <template #actions>
          <Button
            v-for="(link, i) in config.header.links"
            :key="i"
            variant="ghost"
            size="icon"
            as-child
          >
            <NuxtLinkLocale :to="link.to" :target="link.target" :aria-label="link.to">
              <CtIcon :name="link.icon" :size="18" />
            </NuxtLinkLocale>
          </Button>
        </template>
        <template #mobile-menu>
          <LayoutMobileNav />
        </template>
      </SiteHeader>
      <div v-if="showSectionNav || showToc" class="bg-background/95">
        <div
          v-if="showSectionNav"
          class="md:px-8"
          :class="[config.main.padded && 'md:container md:max-w-screen-2xl docs-container']"
        >
          <LayoutHeaderTopLevelNav />
        </div>
        <div v-if="showToc" class="lg:hidden">
          <LayoutToc is-small />
        </div>
      </div>
    </div>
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
          class="sticky top-[calc(var(--docs-header-height,3.5rem)+0.3125rem)] z-30 -ml-2 hidden h-[calc(100dvh-var(--docs-header-height,3.5rem)-0.3125rem)] w-full shrink-0 overflow-y-auto md:block"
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
import CtIcon from '#layers/content/app/components/content/CtIcon.vue';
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

const header = useTemplateRef<HTMLDivElement>('header');
const { height: headerHeight } = useElementSize(header, undefined, { box: 'border-box' });

const config = useDocsConfig();
const showSectionNav = computed(
  () => baseRouteName.value !== 'index' && config.value.aside.levelStyle === 'header',
);
const showToc = computed(
  () =>
    baseRouteName.value !== 'docs-saved' &&
    config.value.toc.enable &&
    config.value.toc.enableInMobile,
);

const showShell = computed(() => !page.value?.fullpage && baseRouteName.value !== 'index');
const showAside = computed(() => showShell.value && (page.value?.aside ?? true));
</script>

<style scoped>
.docs-layout :deep(.docs-content :is(h1, h2, h3, h4, h5, h6)[id]) {
  scroll-margin-top: max(5rem, calc(var(--docs-header-height, 3.5rem) + 0.75rem));
}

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
