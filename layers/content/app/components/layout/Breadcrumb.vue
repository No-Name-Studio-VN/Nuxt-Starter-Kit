<template>
  <!-- This marker reaches the viewport top when the breadcrumb reaches the header. -->
  <div class="relative h-0" aria-hidden="true">
    <div ref="sentinel" class="absolute bottom-[var(--docs-header-height,3.5rem)] size-px" />
  </div>
  <Breadcrumb class="sticky top-[var(--docs-header-height,3.5rem)] z-20 mb-2 pb-2">
    <motion.div
      aria-hidden="true"
      class="bg-background/90 border-border/60 pointer-events-none absolute inset-y-0 -inset-x-2 -z-10 border-b backdrop-blur-sm"
      :initial="false"
      :animate="{ opacity: isPinned && breadcrumbs.length ? 1 : 0 }"
      :transition="{ duration: reducedMotion === 'reduce' ? 0 : 0.18, ease: 'easeOut' }"
    />
    <BreadcrumbList>
      <template v-for="(breadcrumb, index) in breadcrumbs" :key="breadcrumb.title">
        <BreadcrumbItem>
          <NuxtLinkLocale
            v-if="breadcrumbTarget(index, breadcrumb.href)"
            :to="breadcrumbTarget(index, breadcrumb.href)!"
            class="hover:text-foreground transition-colors"
            :class="{ 'text-foreground': index === breadcrumbs.length - 1 }"
          >
            {{ breadcrumb.title }}
          </NuxtLinkLocale>
          <span
            v-else
            class="transition-colors"
            :class="{ 'text-foreground': index === breadcrumbs.length - 1 }"
          >
            {{ breadcrumb.title }}
          </span>
        </BreadcrumbItem>
        <BreadcrumbSeparator v-if="index !== breadcrumbs.length - 1" />
      </template>
    </BreadcrumbList>
  </Breadcrumb>
</template>

<script setup lang="ts">
import { useIntersectionObserver, usePreferredReducedMotion } from '@vueuse/core';
import { motion } from 'motion-v';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbSeparator,
} from '~/components/ui/breadcrumb';

const { navigation, path } = useI18nDocs();
const breadcrumbs = computed(() => useBreadcrumb(path.value, navigation.value));
const sentinel = useTemplateRef<HTMLElement>('sentinel');
const isPinned = shallowRef(false);
const reducedMotion = usePreferredReducedMotion();

useIntersectionObserver(sentinel, ([entry]) => {
  if (entry) isPinned.value = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
});

function breadcrumbTarget(index: number, href: string | undefined) {
  if (index === 0 || !href) return undefined;
  return navTargetFromPath(href, navigation.value);
}
</script>
