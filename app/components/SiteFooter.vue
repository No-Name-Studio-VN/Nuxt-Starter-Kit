<script setup lang="ts">
import { MailIcon } from '@lucide/vue';
import { APP_MANIFEST } from '#shared/constants/manifest';

const localePath = useAppLocalePath();

function localeSectionLink(sectionId: string): string {
  return localePath(`/#${sectionId}`);
}
</script>

<template>
  <footer class="border-t border-border/40 bg-background">
    <!-- Main Footer Content -->
    <div class="mx-auto max-w-5xl px-6 pt-14 pb-10 lg:px-8 lg:pt-16 lg:pb-12">
      <div class="lg:grid lg:grid-cols-12 lg:gap-12">
        <!-- Brand -->
        <div class="lg:col-span-5">
          <NuxtLink :to="localePath('/')" class="inline-flex items-center gap-2.5">
            <NuxtImg src="/favicon.svg" :alt="APP_MANIFEST.short_name" class="size-6" />
            <span class="text-sm font-semibold tracking-tight text-foreground">
              {{ APP_MANIFEST.short_name }}
            </span>
          </NuxtLink>
          <p class="mt-4 max-w-xs text-[13px] leading-relaxed text-muted-foreground">
            {{ $t('footer.tagline') }}
          </p>
        </div>

        <!-- Link Columns -->
        <div class="mt-10 grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 lg:mt-0">
          <!-- Navigation -->
          <div>
            <h3 class="text-xs font-semibold uppercase tracking-widest text-foreground/80">
              {{ $t('footer.navigation') }}
            </h3>
            <ul class="mt-4 space-y-3">
              <li>
                <NuxtLink
                  :to="localeSectionLink('about')"
                  class="text-[13px] text-muted-foreground transition-colors duration-200 hover:text-foreground"
                >
                  {{ $t('footer.about_us') }}
                </NuxtLink>
              </li>
              <li>
                <NuxtLink
                  :to="localeSectionLink('showcase')"
                  class="text-[13px] text-muted-foreground transition-colors duration-200 hover:text-foreground"
                >
                  {{ $t('footer.our_work') }}
                </NuxtLink>
              </li>
              <li>
                <NuxtLink
                  :to="localeSectionLink('faq')"
                  class="text-[13px] text-muted-foreground transition-colors duration-200 hover:text-foreground"
                >
                  {{ $t('footer.faq') }}
                </NuxtLink>
              </li>
              <li>
                <NuxtLink
                  :to="localeSectionLink('contact')"
                  class="text-[13px] text-muted-foreground transition-colors duration-200 hover:text-foreground"
                >
                  {{ $t('footer.contact') }}
                </NuxtLink>
              </li>
            </ul>
          </div>

          <!-- Services -->
          <div>
            <h3 class="text-xs font-semibold uppercase tracking-widest text-foreground/80">
              {{ $t('footer.services') }}
            </h3>
            <ul class="mt-4 space-y-3">
              <li>
                <span class="text-[13px] text-muted-foreground">
                  {{ $t('footer.web_development') }}
                </span>
              </li>
              <li>
                <span class="text-[13px] text-muted-foreground">
                  {{ $t('footer.consulting') }}
                </span>
              </li>
              <li>
                <span class="text-[13px] text-muted-foreground">
                  {{ $t('footer.ui_design') }}
                </span>
              </li>
              <li>
                <span class="text-[13px] text-muted-foreground">
                  {{ $t('footer.maintenance') }}
                </span>
              </li>
            </ul>
          </div>

          <!-- Connect -->
          <div class="col-span-2 sm:col-span-1">
            <h3 class="text-xs font-semibold uppercase tracking-widest text-foreground/80">
              {{ $t('footer.connect') }}
            </h3>
            <ul class="mt-4 space-y-3">
              <li>
                <a
                  href="mailto:contact@nnsvn.me"
                  class="text-[13px] text-muted-foreground transition-colors duration-200 hover:text-foreground"
                >
                  <MailIcon class="mr-2 inline-block size-4" />
                  {{ $t('common.email') }}
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/No-Name-Studio-VN"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-[13px] text-muted-foreground transition-colors duration-200 hover:text-foreground"
                >
                  <SiteIcon name="brand:github" class="mr-2 inline-block size-4" />
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://x.com/nn_myt"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-[13px] text-muted-foreground transition-colors duration-200 hover:text-foreground"
                >
                  <SiteIcon name="brand:x" class="mr-2 inline-block size-4" />
                  X (Twitter)
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- Legal Bar -->
    <div class="border-t border-border/30">
      <div class="mx-auto max-w-5xl px-6 py-5 lg:px-8">
        <div class="flex flex-col-reverse items-center gap-4 sm:flex-row sm:justify-between">
          <div class="flex flex-col items-center gap-0.5 sm:items-start">
            <p class="text-xs text-muted-foreground/60">
              {{ $t('footer.copyright', { year: new Date().getFullYear() }) }}
            </p>
            <p class="text-[11px] text-muted-foreground/40">
              {{ $t('footer.made_in') }}
            </p>
          </div>
          <div class="flex items-center gap-5">
            <NuxtLink
              to="/privacy"
              class="text-xs text-muted-foreground/60 transition-colors duration-200 hover:text-foreground"
            >
              {{ $t('common.privacy') }}
            </NuxtLink>
            <span class="h-3 w-px bg-border/40" aria-hidden="true" />
            <NuxtLink
              to="/terms"
              class="text-xs text-muted-foreground/60 transition-colors duration-200 hover:text-foreground"
            >
              {{ $t('common.terms') }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>
