<script setup lang="ts">
import { BookmarkIcon, XIcon } from '@lucide/vue';
import { usePageData } from '#layers/content/app/composables/usePageData';
import { useSavedDocs } from '#layers/content/app/composables/useSavedDocs';
import { findPageBreadcrumbs } from '~/utils/breadcrumbs';

definePageMeta({ layout: 'docs' });

const { t } = useI18n();
const { page, surroundings } = usePageData();
page.value = null;
surroundings.value = null;

const { navigation } = useI18nDocs();
const { savedPaths, remove } = useSavedDocs();
const savedPages = computed(() =>
  savedPaths.value.map((path) => {
    const crumbs = findPageBreadcrumbs(navigation.value ?? undefined, path);
    return { path, title: crumbs?.at(-1)?.title ?? path };
  }),
);

useSeo({
  title: () => t('docs.saved.title'),
  description: () => t('docs.saved.description'),
  type: 'website',
});
</script>

<template>
  <main class="mx-auto w-full min-w-0 py-6 lg:py-8">
    <LayoutTitle :title="t('docs.saved.title')" :description="t('docs.saved.description')" />
    <ul v-if="savedPages.length" class="max-w-3xl divide-y rounded-md border">
      <li v-for="entry in savedPages" :key="entry.path" class="flex items-center gap-2 p-2">
        <NuxtLinkLocale
          :to="entry.path"
          class="hover:bg-muted focus-visible:ring-ring flex min-w-0 flex-1 items-center gap-3 rounded-md p-2 text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
        >
          <BookmarkIcon class="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
          <span class="wrap-anywhere">{{ entry.title }}</span>
        </NuxtLinkLocale>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          :aria-label="t('docs.saved.remove', { title: entry.title })"
          @click="remove(entry.path)"
        >
          <XIcon aria-hidden="true" />
        </Button>
      </li>
    </ul>
    <Empty v-else class="max-w-3xl border">
      <EmptyHeader>
        <EmptyMedia variant="icon"><BookmarkIcon aria-hidden="true" /></EmptyMedia>
        <EmptyTitle>{{ t('docs.saved.empty_title') }}</EmptyTitle>
        <EmptyDescription>{{ t('docs.saved.empty_description') }}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" as-child>
          <NuxtLinkLocale to="/docs/getting-started/introduction">{{
            t('docs.saved.browse')
          }}</NuxtLinkLocale>
        </Button>
      </EmptyContent>
    </Empty>
  </main>
</template>
