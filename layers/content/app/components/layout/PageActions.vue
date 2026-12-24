<script setup lang="ts">
import type { ContentCollectionItem } from '@nuxt/content';
import {
  ArrowUpRightIcon,
  BookmarkIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  FileTextIcon,
  LinkIcon,
  MessageCircleIcon,
  SparklesIcon,
  SquareTerminalIcon,
} from '@lucide/vue';
import { useTimeoutFn } from '@vueuse/core';
import { joinURL } from 'ufo';
import { useSavedDocs } from '#layers/content/app/composables/useSavedDocs';

const props = defineProps<{
  path: string;
  routePath: string;
  title: string;
  installCommand?: ContentCollectionItem['installCommand'];
}>();

const { t, locale } = useI18n();
const { savedPaths, toggle } = useSavedDocs();
const saved = computed(() => savedPaths.value.includes(props.path));
const requestUrl = useRequestURL();
const site = useSiteConfig();
const { baseURL } = useRuntimeConfig().app;
const pagePath = computed(() => joinURL(baseURL, props.routePath.replace(/\/+$/, '')));
const markdownPath = computed(() => `${pagePath.value}.md`);
const pageUrl = computed(() => new URL(pagePath.value, site.url || requestUrl.origin).href);
const markdownUrl = computed(() => new URL(markdownPath.value, pageUrl.value).href);
const askHeading = computed(() =>
  props.path.startsWith('/docs/components/')
    ? t('docs.actions.ask_component')
    : t('docs.actions.ask_page'),
);
const prompt = computed(() =>
  encodeURIComponent(
    t('docs.actions.prompt', {
      title: props.title,
      url: markdownUrl.value,
    }),
  ),
);

const { packageManagers } = usePm();
const syncState = useCookie<{ scope: string; value?: string }[]>('tabs-sync-state', {
  default: () => [],
  readonly: true,
});
const activePm = computed(() => {
  const selected = Array.isArray(syncState.value)
    ? syncState.value.find((entry) => entry?.scope === '_pm')?.value
    : undefined;
  return packageManagers.value.find((pm) => pm.name === selected) ?? packageManagers.value[0];
});
const installCommand = computed(() => {
  const pm = activePm.value;
  const command = props.installCommand;
  if (!pm || !command) return;
  return command.kind === 'create'
    ? `${pm.command}create ${command.name}`
    : `${pm.command}${pm.install}${command.saveDev ? pm.saveDev : ''}${command.name}`;
});

const feedback = shallowRef<'idle' | 'copied' | 'failed'>('idle');
const pending = shallowRef(false);
const feedbackLabels = computed(() => ({
  idle: t('docs.actions.copy_page'),
  copied: t('docs.actions.copied'),
  failed: t('docs.actions.copy_failed'),
}));
const { start: resetFeedback, stop: stopFeedback } = useTimeoutFn(
  () => {
    feedback.value = 'idle';
  },
  1900,
  { immediate: false },
);

let markdown: string | undefined;
let markdownRequest: Promise<string> | undefined;
const controller = new AbortController();
onScopeDispose(() => controller.abort());

function loadMarkdown(): Promise<string> {
  markdownRequest ??= fetch(markdownPath.value, { signal: controller.signal })
    .then(async (response) => {
      const type = response.headers.get('Content-Type') ?? '';
      if (!response.ok || !/^text\/(?:markdown|plain)(?:;|$)/i.test(type)) {
        throw new Error('Markdown response unavailable');
      }
      markdown = await response.text();
      return markdown;
    })
    .catch((error: unknown) => {
      markdownRequest = undefined;
      throw error;
    });
  return markdownRequest;
}

function prefetchMarkdown() {
  void loadMarkdown().catch(() => {});
}

onMounted(prefetchMarkdown);

async function copy(write: () => Promise<void>) {
  if (pending.value) return;
  pending.value = true;
  stopFeedback();
  feedback.value = 'idle';
  try {
    await write();
    feedback.value = 'copied';
  } catch {
    feedback.value = 'failed';
  } finally {
    if (!controller.signal.aborted) resetFeedback();
    pending.value = false;
  }
}

function copyMarkdown() {
  void copy(async () => {
    if (markdown !== undefined) return navigator.clipboard.writeText(markdown);
    // Start writing during the click even if the network response is not ready yet.
    if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
      const contents = loadMarkdown().then((text) => new Blob([text], { type: 'text/plain' }));
      void contents.catch(() => {});
      return navigator.clipboard.write([new ClipboardItem({ 'text/plain': contents })]);
    }
    return navigator.clipboard.writeText(await loadMarkdown());
  });
}

function copyText(text: string) {
  void copy(() => navigator.clipboard.writeText(text));
}
</script>

<template>
  <div class="flex flex-wrap items-center justify-end gap-2" :lang="locale">
    <Button
      type="button"
      :variant="saved ? 'secondary' : 'outline'"
      size="sm"
      :aria-pressed="saved"
      :aria-label="t('docs.actions.save_page')"
      @click="toggle(props.path)"
    >
      <BookmarkIcon :class="{ 'fill-current text-primary': saved }" aria-hidden="true" />
      {{ t('docs.actions.save') }}
    </Button>

    <ButtonGroup :aria-label="t('docs.actions.page_actions')">
      <Button
        type="button"
        variant="outline"
        size="sm"
        :aria-label="t('docs.actions.copy_page')"
        :aria-disabled="pending"
        @focus="prefetchMarkdown"
        @pointerenter="prefetchMarkdown"
        @click="copyMarkdown"
      >
        <CheckIcon v-if="feedback === 'copied'" aria-hidden="true" />
        <CopyIcon v-else aria-hidden="true" />
        <span class="grid" aria-hidden="true">
          <span
            v-for="(label, state) in feedbackLabels"
            :key="state"
            class="col-start-1 row-start-1"
            :class="{ invisible: feedback !== state }"
            >{{ label }}</span
          >
        </span>
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            :aria-label="t('docs.actions.more')"
            @pointerenter="prefetchMarkdown"
          >
            <ChevronDownIcon aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          :side-offset="6"
          class="w-max min-w-64 max-w-[calc(100vw-2rem)] p-1.5"
          :lang="locale"
        >
          <DropdownMenuGroup>
            <DropdownMenuItem class="gap-3 p-2" @select="copyMarkdown">
              <CopyIcon aria-hidden="true" />
              <span class="grid">
                <span>{{ t('docs.actions.copy_markdown') }}</span>
                <span class="text-muted-foreground text-xs">{{
                  t('docs.actions.copy_markdown_hint')
                }}</span>
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem as-child class="gap-3 p-2">
              <a :href="markdownPath" target="_blank" rel="noopener noreferrer">
                <FileTextIcon aria-hidden="true" />
                <span class="grid">
                  <span>{{ t('docs.actions.view_markdown') }}</span>
                  <span class="text-muted-foreground text-xs">{{
                    t('docs.actions.view_markdown_hint')
                  }}</span>
                </span>
                <ArrowUpRightIcon class="ml-auto" aria-hidden="true" />
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem class="gap-3 p-2" @select="copyText(pageUrl)">
              <LinkIcon aria-hidden="true" />
              {{ t('docs.actions.copy_link') }}
            </DropdownMenuItem>
            <DropdownMenuItem
              v-if="installCommand"
              class="items-start gap-3 p-2"
              @select="copyText(installCommand)"
            >
              <SquareTerminalIcon class="mt-0.5" aria-hidden="true" />
              <span class="grid">
                <span>{{ t('docs.actions.copy_install') }}</span>
                <span class="text-muted-foreground text-xs">{{ activePm?.name }}</span>
              </span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel class="text-muted-foreground text-xs font-normal">{{
              askHeading
            }}</DropdownMenuLabel>
            <DropdownMenuItem as-child class="gap-3 p-2">
              <a
                :href="`https://chatgpt.com/?q=${prompt}`"
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircleIcon aria-hidden="true" />
                {{ t('docs.actions.open_chatgpt') }}
                <ArrowUpRightIcon class="ml-auto" aria-hidden="true" />
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem as-child class="gap-3 p-2">
              <a
                :href="`https://claude.ai/new?q=${prompt}`"
                target="_blank"
                rel="noopener noreferrer"
              >
                <SparklesIcon aria-hidden="true" />
                {{ t('docs.actions.open_claude') }}
                <ArrowUpRightIcon class="ml-auto" aria-hidden="true" />
              </a>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>

    <span role="status" aria-atomic="true" class="sr-only">
      {{ feedback === 'idle' ? '' : feedbackLabels[feedback] }}
    </span>
  </div>
</template>
