<template>
  <ScrollArea
    v-if="!isSmall"
    orientation="vertical"
    class="z-30 hidden overflow-y-auto md:block lg:block"
    type="hover"
  >
    <div
      class="flex flex-col gap-5"
      :class="[
        config.aside.useLevel && config.aside.levelStyle === 'aside'
          ? 'h-[calc(100vh-6.5rem)]'
          : 'h-[calc(100vh-10rem)]',
      ]"
    >
      <div v-if="pending || tocLinks.length" :aria-busy="pending">
        <p class="mb-2 text-base font-semibold">
          {{ $t(title) }}
        </p>
        <LayoutNavigationSkeleton v-if="pending" :label="$t('docs.loading_toc')" />
        <AnimatedToc
          v-else
          v-model="activeIndex"
          :select-on-click="false"
          :items="items"
          title=""
          :aria-label="$t(title)"
          :progress-bar="config.toc.progressBar"
          :class="[(linkRows.length || iconLinks?.length) && 'border-b pb-5']"
        />
      </div>
      <div
        v-if="linkRows.length"
        class="flex flex-col gap-3 text-muted-foreground"
        :class="[iconLinks?.length && 'border-b pb-5']"
      >
        <template v-for="(link, i) in linkRows" :key="i">
          <NuxtLinkLocale
            v-if="link"
            :to="link.to"
            :target="link.target"
            class="flex w-full gap-1 underline-offset-4 hover:underline"
          >
            <CtIcon v-if="link.icon" :name="link.icon" class="mr-1 self-center" />
            {{ $t(link.title) }}
            <ArrowUpRightIcon class="text-muted-foreground ml-auto self-center" :size="13" />
          </NuxtLinkLocale>
          <ViewMarkdownDialog v-else-if="markdownSourcePath" :source-path="markdownSourcePath" />
        </template>
      </div>
      <div v-if="iconLinks" class="text-muted-foreground">
        <NuxtLinkLocale v-for="(link, i) in iconLinks" :key="i" :to="link.to" :target="link.target">
          <Button size="icon" variant="ghost" class="size-7">
            <CtIcon v-if="link.icon" :name="link.icon" />
          </Button>
        </NuxtLinkLocale>
      </div>
      <div class="grow" />
      <LayoutCarbonAds v-if="isDesktop && carbonAdsEnabled" />
    </div>
  </ScrollArea>
  <Collapsible v-else v-model:open="isOpen" class="block w-full text-sm lg:hidden">
    <CollapsibleTrigger class="flex w-full px-4 md:px-8 py-3 text-left font-medium">
      {{ $t(title) }}
      <ChevronRightIcon
        class="ml-auto self-center transition-all"
        :class="[isOpen && 'rotate-90']"
      />
    </CollapsibleTrigger>
    <CollapsibleContent>
      <LayoutNavigationSkeleton
        v-if="pending"
        :label="$t('docs.loading_toc')"
        class="mx-4 mb-3 pl-2"
      />
      <AnimatedToc
        v-else
        v-model="activeIndex"
        :select-on-click="false"
        :items="items"
        title=""
        :aria-label="$t(title)"
        :progress-bar="config.toc.progressBar"
        class="mx-4 mb-3 w-auto pl-2 text-sm"
      />
    </CollapsibleContent>
  </Collapsible>
</template>

<script setup lang="ts">
import { AnimatedToc } from '@/components/ui/animated-toc';
import { useContentToc } from '#layers/content/app/composables/useContentToc';
import CtIcon from '#layers/content/app/components/content/CtIcon.vue';
import { ArrowUpRightIcon, ChevronRightIcon } from '@lucide/vue';
import { useDocsToc } from '#layers/content/app/composables/useDocsToc';
import ViewMarkdownDialog from './ViewMarkdownDialog.vue';

const props = defineProps<{ isSmall: boolean; markdownSourcePath?: string }>();
const config = useDocsConfig();
const { tocLinks, pending } = useDocsToc();
const { items, activeIndex } = useContentToc(tocLinks);

const { title, links: configLinks, iconLinks, carbonAds } = useDocsConfig().value.toc;

const isDesktop = useMediaQuery('(min-width: 1024px)');
const carbonAdsEnabled = computed(
  () => carbonAds.enable && !(import.meta.dev && carbonAds.disableInDev),
);

const isOpen = ref(false);

const { url, enabledToc, text, icon } = useEditLink();

const links = computed(() => {
  if (enabledToc.value) {
    return configLinks.concat([
      {
        title: text,
        icon,
        to: url.value,
        target: '_blank',
        showLinkIcon: true,
      },
    ]);
  }
  return configLinks;
});
const linkRows = computed(() => {
  if (!props.markdownSourcePath) return links.value;
  const issueIndex = links.value.findIndex(
    (link) =>
      link.title === 'docs.issuelink.title' || link.title === config.value.main.issueLink.text,
  );
  const insertAt = issueIndex === -1 ? links.value.length : issueIndex + 1;
  return [...links.value.slice(0, insertAt), null, ...links.value.slice(insertAt)];
});
</script>
