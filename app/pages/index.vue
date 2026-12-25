<script setup lang="ts">
import { usePreferredReducedMotion } from '@vueuse/core';
import { joinURL } from 'ufo';
import {
  NuxtIcon,
  ShadcnUiIcon,
  TailwindCssIcon,
  TypeScriptIcon,
  VueDotjsIcon,
} from 'vue3-simple-icons';
import { APP_MANIFEST } from '#shared/constants/manifest';

definePageMeta({
  breadcrumb: 'common.home',
});

const { locale, t } = useI18n();

useSeo({
  title: APP_MANIFEST.short_name,
  description: computed(() => t('home.description')),
  type: 'website',
});

// Keep the landing copy here so the default page does not depend on a content collection.
const copy = computed(() =>
  locale.value === 'vi'
    ? {
        badge: 'Khám phá Kit Manager cho macOS',
        title: ['Bộ khởi tạo cho ứng dụng Nuxt', 'với mã nguồn của riêng bạn.'],
        start: 'Bắt đầu',
        demo: 'Kit Manager cho macOS: thiết lập dự án mới, xem trước khi thêm mô-đun và kiểm tra bản nâng cấp.',
        builtWith: 'Công nghệ sử dụng',
        install: 'Bắt đầu bằng một lệnh',
        description:
          'CLI tạo ứng dụng Nuxt, hỏi bạn muốn dùng mô-đun nào và thêm các layer mà những mô-đun đó cần.',
        copyCommand: 'Sao chép lệnh',
        copyFailed: 'Không thể sao chép lệnh. Hãy chọn và sao chép thủ công.',
        docs: 'Tài liệu',
      }
    : {
        badge: 'Meet Kit Manager for macOS',
        title: ['Build your next Nuxt app with', 'a kit you can make your own.'],
        start: 'Get started',
        demo: 'Kit Manager for macOS: set up a new project, preview a module addition, and review an upgrade.',
        builtWith: 'Built with',
        install: 'Start with one command',
        description:
          'The CLI creates a Nuxt app, asks which modules you want, and includes the layers those modules depend on.',
        copyCommand: 'Copy command',
        copyFailed: 'Couldn’t copy the command. Select and copy it manually.',
        docs: 'Documentation',
      },
);

const stack = [
  { name: 'Nuxt', icon: NuxtIcon },
  { name: 'Vue', icon: VueDotjsIcon },
  { name: 'TypeScript', icon: TypeScriptIcon },
  { name: 'Tailwind CSS', icon: TailwindCssIcon },
  { name: 'shadcn-vue', icon: ShadcnUiIcon },
];
const command = 'npm create nuxt-saas@latest my-app';
const projectUrl = 'https://github.com/No-Name-Studio-VN/Nuxt-Starter-Kit';
const media = joinURL(useRuntimeConfig().app.baseURL, 'images/starter-kit/');
const copyStatus = shallowRef<'success' | 'failed'>();

async function copyCommand() {
  try {
    await navigator.clipboard.writeText(command);
    copyStatus.value = 'success';
  } catch {
    copyStatus.value = 'failed';
  }
}

const mounted = shallowRef(false);
const reducedMotion = usePreferredReducedMotion();
const allowMotion = computed(() => mounted.value && reducedMotion.value === 'no-preference');
const sky = useTemplateRef<HTMLVideoElement>('sky');
const demo = useTemplateRef<HTMLVideoElement>('demo');
const demoPlaying = shallowRef(false);

onMounted(() => {
  mounted.value = true;
});

watch(
  allowMotion,
  (allowed) => {
    if (allowed) void demo.value?.play().catch(() => {});
    else demo.value?.pause();
  },
  { flush: 'post' },
);

// The demo's controls also pause the decorative sky so neither keeps moving on its own.
watch([sky, demoPlaying], ([video, playing]) => {
  if (playing) void video?.play().catch(() => {});
  else video?.pause();
});
</script>

<template>
  <div class="kit-landing">
    <ExtensionSlot name="home:hero">
      <header
        class="launch-hero"
        :style="{ backgroundImage: `url('${media}sky.jpg')` }"
        aria-labelledby="starter-kit-title"
      >
        <video
          v-if="allowMotion"
          ref="sky"
          class="hero-video"
          :src="`${media}sky.mp4`"
          :poster="`${media}sky.jpg`"
          aria-hidden="true"
          preload="none"
          muted
          loop
          playsinline
        />
        <div class="hero-copy">
          <Badge variant="outline" class="hero-badge min-h-6" as-child>
            <a href="#kit-manager-demo">{{ copy.badge }} <span aria-hidden="true">›</span></a>
          </Badge>
          <h1 id="starter-kit-title" class="hero-title">
            <span v-for="line in copy.title" :key="line">{{ line }}</span>
          </h1>
          <Button size="lg" class="min-h-11 rounded-full" as-child>
            <a href="#kit-quickstart">{{ copy.start }}</a>
          </Button>
        </div>
        <figure id="kit-manager-demo" class="hero-stage" tabindex="-1">
          <video
            ref="demo"
            class="hero-demo"
            :src="`${media}kit-manager-workflow.mp4`"
            :poster="`${media}manager-overview-light.jpg`"
            aria-describedby="kit-manager-demo-description"
            width="1180"
            height="720"
            preload="none"
            controls
            muted
            playsinline
            @playing="demoPlaying = true"
            @pause="demoPlaying = false"
            @ended="demoPlaying = false"
            @error="demoPlaying = false"
          />
          <figcaption id="kit-manager-demo-description" class="sr-only">{{ copy.demo }}</figcaption>
        </figure>
      </header>
    </ExtensionSlot>

    <section class="kit-frame stack-band" aria-labelledby="built-with-title">
      <h2 id="built-with-title">{{ copy.builtWith }}</h2>
      <ul class="stack-list" role="list">
        <li v-for="item in stack" :key="item.name">
          <component :is="item.icon" aria-hidden="true" />
          <span>{{ item.name }}</span>
        </li>
      </ul>
    </section>

    <div class="kit-band">
      <section
        id="kit-quickstart"
        class="kit-frame quickstart"
        aria-labelledby="quickstart-title"
        tabindex="-1"
      >
        <div class="command-art">
          <div class="command-slip">
            <img :src="`${media}page-curl.png`" alt="" width="95" height="95" loading="lazy" />
            <code>{{ command }}</code>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              class="min-h-11"
              @click="copyCommand"
            >
              {{ copy.copyCommand }}
            </Button>
          </div>
        </div>
        <div class="quickstart-copy">
          <h2 id="quickstart-title">{{ copy.install }}</h2>
          <p class="quickstart-description">{{ copy.description }}</p>
          <div class="flex flex-wrap gap-2">
            <Button class="min-h-11" as-child>
              <NuxtLinkLocale to="/docs/getting-started/installation">{{
                copy.docs
              }}</NuxtLinkLocale>
            </Button>
            <Button variant="outline" class="min-h-11" as-child>
              <NuxtLink :to="projectUrl" external>GitHub</NuxtLink>
            </Button>
          </div>
        </div>
        <p class="copy-status" role="status">
          {{
            copyStatus === 'success'
              ? $t('common.copy.success')
              : copyStatus === 'failed'
                ? copy.copyFailed
                : ''
          }}
        </p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.launch-hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  color: #0a0d0e;
  background: #d9f3f8 center / cover no-repeat;
}

.hero-video,
.launch-hero::after {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
}

.hero-video {
  object-fit: cover;
}

.dark .launch-hero {
  color: #fff;
}

.dark .launch-hero::after {
  content: '';
  background: rgb(10 19 29 / 68%);
}

.hero-copy {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 121px 24px 77px;
  text-align: center;
}

.hero-badge {
  color: inherit;
  border-color: color-mix(in srgb, currentColor 24%, transparent);
}

.hero-title {
  margin: 16px auto 36px;
  font-size: clamp(32px, 4.2vw, 48px);
  font-weight: 470;
  line-height: 1.08334;
  letter-spacing: -0.045em;
  text-wrap: balance;
}

.hero-title span {
  display: block;
}

.hero-stage {
  width: min(calc(100% - 2 * clamp(16px, 6vw, 60px)), 1272px);
  margin-inline: auto;
  border-radius: clamp(12px, 2vw, 20px);
  box-shadow: 0 24px 65px rgb(15 37 57 / 38%);
  scroll-margin-top: 90px;
}

.hero-demo {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1180 / 720;
  border-radius: inherit;
  background: #fff;
}

.kit-frame {
  width: min(calc(100% - 2 * clamp(16px, 6.3vw, 96px)), 1300px);
  margin-inline: auto;
  border-inline: 1px solid var(--border);
}

.stack-band {
  padding: 44px 24px 36px;
  text-align: center;
}

.stack-band h2 {
  color: var(--muted-foreground);
  font-size: 17px;
  font-weight: 500;
}

.stack-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: clamp(16px, 4vw, 64px);
  margin: 28px 0 0;
  padding: 0;
  list-style: none;
}

.stack-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: clamp(15px, 1.6vw, 21px);
  font-weight: 600;
  letter-spacing: -0.025em;
}

.stack-list svg {
  width: 1.17em;
  height: 1.17em;
}

.kit-band {
  border-block: 1px solid var(--border);
}

.quickstart {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  scroll-margin-top: 90px;
}

.command-art {
  display: grid;
  place-items: center;
  min-height: clamp(190px, 19vw, 280px);
  padding: 24px clamp(12px, 3vw, 40px);
  background: #e1f3fa;
}

.dark .command-art {
  background: #243944;
}

.command-slip {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 10px 16px;
  width: 100%;
  max-width: 440px;
  padding: 22px 18px;
  border-radius: var(--radius);
  background: var(--background);
  color: var(--foreground);
  text-align: center;
}

.command-slip img {
  position: absolute;
  top: 0;
  right: 0;
  width: 26px;
  height: auto;
  pointer-events: none;
}

.command-slip code {
  font-size: 13px;
  overflow-wrap: anywhere;
}

.quickstart-copy {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  gap: 14px;
  padding: 28px clamp(16px, 4vw, 56px);
}

.quickstart-copy h2 {
  font-size: clamp(23px, 3vw, 34px);
  font-weight: 550;
  line-height: 1.15;
  letter-spacing: -0.035em;
  text-wrap: balance;
}

.quickstart-description,
.copy-status {
  color: var(--muted-foreground);
}

.copy-status:not(:empty) {
  grid-column: 1 / -1;
  padding: 0 16px 12px;
  font-size: 14px;
  text-align: center;
}

.copy-status:empty {
  padding: 0;
  height: 0;
}

@media (max-width: 760px) {
  .quickstart {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 641px) {
  .hero-copy {
    align-items: flex-start;
    padding: 104px 24px 54px;
    text-align: left;
  }
  .hero-title {
    margin-inline: 0;
    margin-bottom: 27px;
    text-wrap: pretty;
  }
  .stack-band {
    padding: 32px 16px;
  }
  .stack-list {
    margin-top: 20px;
  }
}
</style>
