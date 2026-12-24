<template>
  <div class="mt-16">
    <!-- Separator with links -->
    <div v-if="enabledDocsFooter" class="flex w-full items-center text-left mt-6 mb-10">
      <div class="flex-1 border-t border-border" />
      <div class="mx-3 flex min-w-0 font-medium">
        <div
          class="flex min-w-0 flex-col items-start gap-1 text-sm text-muted-foreground sm:flex-row sm:gap-2"
        >
          <div class="flex min-w-0 flex-col">
            <NuxtLinkLocale
              :to="main.issueLink.pattern"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <CtIcon :name="main.issueLink.icon" class="size-3.5 shrink-0" />
              <span class="min-w-0 wrap-break-word">{{
                $te(main.issueLink.text) ? $t(main.issueLink.text) : main.issueLink.text
              }}</span>
            </NuxtLinkLocale>
            <div v-if="markdownSourcePath" :class="[hasDesktopToc && 'lg:hidden']">
              <ViewMarkdownDialog :source-path="markdownSourcePath" in-footer />
            </div>
          </div>

          <span aria-hidden="true" class="hidden py-1.5 text-xs text-muted-foreground/50 sm:inline"
            >·</span
          >

          <NuxtLinkLocale
            :to="url"
            target="_blank"
            rel="noopener"
            class="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <CtIcon :name="icon" class="size-3.5 shrink-0" />
            <span class="min-w-0 wrap-break-word">{{ $te(text) ? $t(text) : text }}</span>
          </NuxtLinkLocale>
        </div>
      </div>
      <div class="flex-1 border-t border-border" />
    </div>

    <LayoutPrevNext />

    <div class="flex">
      <LayoutCarbonAds v-if="!isDesktop && carbonAdsEnabled" class="mx-auto" />
    </div>
  </div>
</template>

<script setup lang="ts">
import CtIcon from '#layers/content/app/components/content/CtIcon.vue';
import ViewMarkdownDialog from './ViewMarkdownDialog.vue';

defineProps<{ markdownSourcePath?: string; hasDesktopToc?: boolean }>();

const { toc, main } = useDocsConfig().value;
const isDesktop = useMediaQuery('(min-width: 1024px)');
const { url, enabledDocsFooter, text, icon } = useEditLink();

const carbonAdsEnabled = computed(
  () =>
    toc.carbonAds.enable &&
    !toc.carbonAds.disableInMobile &&
    !(import.meta.dev && toc.carbonAds.disableInDev),
);
</script>
