<script setup lang="ts">
import type { HighlighterCore } from 'shiki/core';
import CtCodeBlock from '#layers/content/app/components/content/CtCodeBlock.vue';
import CtIcon from '#layers/content/app/components/content/CtIcon.vue';
import { useFileIcon } from '~/composables/useFileIcon';

const props = defineProps<{ sourcePath: string; inFooter?: boolean }>();

const { t } = useI18n();
const colorMode = useColorMode();
const markdownIcon = useFileIcon('md');
const open = shallowRef(false);
const source = shallowRef<string>();
const failed = shallowRef(false);
const highlighter = shallowRef<HighlighterCore>();

const tokens = computed(() => {
  if (source.value === undefined || !highlighter.value) return;
  try {
    return highlighter.value.codeToTokensBase(source.value, {
      lang: 'markdown',
      theme: colorMode.value === 'dark' ? 'github-dark' : 'github-light',
    });
  } catch {
    // Highlighting is optional; source stays readable and copyable as plain text.
  }
});

watch(
  () => props.sourcePath,
  () => {
    open.value = false;
  },
);

watch(open, async (isOpen, _, onCleanup) => {
  if (!isOpen) return;

  const controller = new AbortController();
  onCleanup(() => controller.abort());
  const { signal } = controller;
  source.value = undefined;
  failed.value = false;

  try {
    const response = await fetch(props.sourcePath, { signal });
    const type = response.headers.get('Content-Type') ?? '';
    if (!response.ok || !/^text\/(?:markdown|plain)(?:;|$)/i.test(type)) {
      throw new Error('Markdown response unavailable');
    }
    const text = await response.text();
    if (signal.aborted) return;
    source.value = text;
  } catch {
    if (!signal.aborted) failed.value = true;
    return;
  }

  if (highlighter.value) return;
  try {
    const { getDocsMarkdownHighlighter } =
      await import('#layers/content/app/utils/docsMarkdownHighlight');
    const result = await getDocsMarkdownHighlighter();
    if (!signal.aborted) highlighter.value = result;
  } catch {
    // The exact source is already available without highlighting.
  }
});
</script>

<template>
  <Dialog v-model:open="open">
    <DialogTrigger as-child>
      <button
        type="button"
        class="flex w-full cursor-pointer items-center text-left"
        :class="
          inFooter
            ? 'gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground'
            : 'gap-2 underline-offset-4 hover:underline'
        "
      >
        <CtIcon :name="markdownIcon" :size="inFooter ? 14 : undefined" aria-hidden="true" />
        {{ t('docs.actions.view_markdown') }}
      </button>
    </DialogTrigger>
    <DialogContent class="p-4 sm:max-w-4xl sm:p-6 motion-reduce:animate-none">
      <DialogHeader class="pr-6 text-left">
        <DialogTitle>{{ t('docs.actions.view_markdown') }}</DialogTitle>
        <DialogDescription>{{ t('docs.actions.markdown_source_description') }}</DialogDescription>
      </DialogHeader>
      <div
        v-if="source !== undefined"
        class="min-w-0 **:[[role=region]]:max-h-[60dvh] **:[[role=region]]:overflow-y-auto"
      >
        <CtCodeBlock :code="source" language="markdown" preserve-source>
          <pre
            v-if="tokens"
            class="shiki"
          ><code><span v-for="(line, index) in tokens" :key="index" class="line"><span v-for="token in line" :key="token.offset" :style="{ color: token.color }">{{ token.content }}</span>{{ index < tokens.length - 1 ? '\n' : '' }}</span></code></pre>
          <pre v-else><code>{{ source }}</code></pre>
        </CtCodeBlock>
      </div>
      <p v-else-if="failed" role="alert" class="text-muted-foreground text-sm">
        {{ t('docs.actions.markdown_source_error') }}
      </p>
      <p v-else role="status" class="text-muted-foreground text-sm">
        {{ t('docs.actions.markdown_source_loading') }}
      </p>
    </DialogContent>
  </Dialog>
</template>
