<template>
  <div v-if="!page?.body" class="flex h-[calc(100vh-3.5rem)] items-center justify-center">
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CircleXIcon />
        </EmptyMedia>
        <EmptyTitle>{{ $t('errors.not_found.title') }}</EmptyTitle>
        <EmptyDescription>{{ $t('errors.not_found.description') }}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <InputGroup class="sm:w-3/4">
          <InputGroupInput
            :placeholder="$t('cta.search_pages')"
            readonly
            @click.stop="openSearchDialog()"
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupAddon align="inline-end">
            <Kbd>/</Kbd>
          </InputGroupAddon>
        </InputGroup>
        <EmptyDescription>
          <i18n-t keypath="cta.need_help">
            <template #contact>
              <NuxtLinkLocale href="/#contact">
                {{ $t('cta.contact') }}
              </NuxtLinkLocale>
            </template>
          </i18n-t>
        </EmptyDescription>
      </EmptyContent>
    </Empty>
  </div>

  <div v-else>
    <div
      v-if="page?.fullpage"
      class="px-4 py-6 md:px-8"
      :class="[config.main.padded && 'container docs-container']"
    >
      <LayoutTranslationNotice v-if="isFallback" class="mb-4" />
      <ContentRenderer :key="page.id" :value="page" :data="config.data" :lang="contentLocale" />
    </div>
    <main
      v-else
      class="relative py-6"
      :class="[hasDesktopToc && 'lg:grid lg:grid-cols-[1fr_220px] lg:gap-14 lg:py-8']"
    >
      <div ref="article" class="mx-auto w-full min-w-0">
        <LayoutBreadcrumb
          v-if="page?.body && config.main.breadCrumb && (page.breadcrumb ?? true)"
        />
        <LayoutTranslationNotice v-if="isFallback" class="mb-4" />
        <LayoutTitle
          v-if="config.main.showTitle"
          :lang="contentLocale"
          :title="page?.title"
          :description="page?.description"
          :badges="page?.badges"
          :authors="page?.authors"
        >
          <template v-if="isSavableDocsPath(normalizedRoutePath)" #actions>
            <LayoutPageActions
              :path="normalizedRoutePath"
              :route-path="routePath"
              :title="page.title"
              :install-command="page.installCommand"
            />
          </template>
        </LayoutTitle>

        <ContentRenderer
          :key="page.id"
          :value="renderPage ?? page"
          :data="config.data"
          :components="docsComponents"
          :lang="contentLocale"
          class="docs-content"
        />

        <LayoutDocsFooter
          :markdown-source-path="markdownSourcePath"
          :has-desktop-toc="hasDesktopToc"
        />
      </div>
      <div v-if="hasDesktopToc" class="hidden text-sm lg:block">
        <div
          class="sticky"
          :class="[
            config.aside.useLevel && config.aside.levelStyle === 'aside'
              ? 'md:top-22.75'
              : 'md:top-33.25',
          ]"
        >
          <LayoutToc :is-small="false" :markdown-source-path="markdownSourcePath" />
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
// import { findPageHeadline } from '@nuxt/content/utils'
import { CircleXIcon, SearchIcon } from '@lucide/vue';
import { joinURL } from 'ufo';
import { useDocsPageContent, usePageData } from '#layers/content/app/composables/usePageData';
import { isSavableDocsPath } from '#layers/content/app/composables/useSavedDocs';
import DocsSection from '#layers/content/app/components/layout/DocsSection.vue';
import { useDocsSections } from '#layers/content/app/composables/useDocsSections';
import {
  isContentPathWithin,
  normalizeContentPath,
  toDocsRawMarkdownPath,
} from '#layers/content/app/utils/contentPaths';
import { groupDocsSections } from '#layers/content/app/utils/docsSections';
import { BLOG_CONTENT_PATH, parseBlogContentPath } from '#layers/content/app/utils/blogPaths';

const route = useRoute();
// <NuxtPage> is keyed by path, so each instance renders exactly one path.
const routePath = route.path;

const { page: sharedPage, surroundings } = usePageData();
const { navigation } = useI18nDocs();
const { locale, defaultLocale, availableLocales } = useI18n();
if (
  useRuntimeConfig().public.blogBasePath !== BLOG_CONTENT_PATH &&
  parseBlogContentPath(routePath, availableLocales, false)
) {
  throw createError({ statusCode: 404, statusMessage: 'Page Not Found' });
}
const localePath = useLocalePath();
const normalizedRoutePath = normalizeContentPath(routePath, locale.value, defaultLocale);
const markdownSourcePath = isSavableDocsPath(normalizedRoutePath)
  ? joinURL(useRuntimeConfig().app.baseURL, toDocsRawMarkdownPath(routePath))
  : undefined;

// Step 1: This instance owns its content. It must not render from shared state:
// while the next route resolves, shared state can still hold the previous page,
// and swapping it mid-transition unmounts a suspended ContentRenderer.
const { data: pageData } = await useDocsPageContent(routePath);
const page = computed(() => pageData.value?.page ?? null);
const isFallback = computed(() => pageData.value?.isFallback ?? false);
const contentLocale = computed(() => (isFallback.value ? defaultLocale : locale.value));
// Publish before rendering so the layout, toc, and edit link match this page.
sharedPage.value = page.value;

const article = useTemplateRef<HTMLElement>('article');
const enhanceDocs = isContentPathWithin(normalizedRoutePath, '/docs') && !page.value?.fullpage;
const docsComponents = enhanceDocs ? { 'docs-section': DocsSection } : undefined;
const renderPage = computed(() => {
  const document = page.value;
  if (!enhanceDocs || !document?.body) return document;
  // The renderer receives a display-only tree; shared content and its TOC are unchanged.
  return { ...document, body: groupDocsSections(document.body) };
});
if (enhanceDocs) useDocsSections(article, routePath);

// Unknown paths keep the not-found state below but answer 404, so crawlers drop
// them and prerendering doesn't bake them into static 200 pages.
const requestEvent = useRequestEvent();
if (requestEvent && !page.value) {
  setResponseStatus(requestEvent, 404, 'Page Not Found');
}

// Reuse the layout's navigation so prev/next match the localized sidebar.
watch(
  [navigation, page],
  ([items, currentPage]) => {
    surroundings.value = items && currentPage ? findSurroundings(items, normalizedRoutePath) : null;
  },
  { immediate: true },
);

const config = useDocsConfig();
const hasDesktopToc = computed(() => config.value.toc.enable && (page.value?.toc ?? true));

const title = computed(() => page.value?.seo?.title || page.value?.title);
const description = computed(() => page.value?.seo?.description || page.value?.description);

// const headline = computed(() => findPageHeadline(navigation.value, page.value?.path))

definePageMeta({
  layout: 'docs',
});

useSeo({
  title,
  description,
  type: 'article',
  modifiedAt: computed(() => {
    const value = page.value && 'modifiedAt' in page.value ? page.value.modifiedAt : undefined;
    return typeof value === 'string' ? value : undefined;
  }),
  breadcrumbs: computed(() =>
    page.value
      ? findPageBreadcrumbs(navigation.value ?? undefined, normalizedRoutePath)?.map((item) => ({
          ...item,
          path: localePath(navTargetFromPath(item.path, navigation.value)),
        }))
      : undefined,
  ),
});

// defineOgImageComponent(config.value.site.ogImageComponent, {
//   headline: headline.value,
//   title: page.value?.title,
//   description: page.value?.description,
// })

// if (page.value?.ogImage) {
//   defineOgImage(page.value?.ogImage)
// }

const { setOpen } = useSearchDialogStore();
function openSearchDialog() {
  setOpen(true);
}
</script>
