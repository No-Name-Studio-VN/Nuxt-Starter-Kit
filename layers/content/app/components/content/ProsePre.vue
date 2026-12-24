<template>
  <img
    v-if="diagramSrc"
    :src="diagramSrc"
    :alt="code.trim()"
    class="mx-auto block h-auto max-w-full"
    :class="{ 'rounded-lg border bg-card shadow-xs': lifted }"
  />
  <CtCodeBlock
    v-else
    :code="code"
    :language="language"
    :filename="filename"
    :highlights="highlights"
    :meta="meta"
  >
    <pre :class="$props.class" :style="style"><slot /></pre>
  </CtCodeBlock>
</template>

<script setup lang="ts">
import { renderMermaidSVG } from 'beautiful-mermaid';
import type { BuiltinLanguage } from 'shiki';

const props = withDefaults(
  defineProps<{
    code?: string;
    language?: BuiltinLanguage;
    filename?: string;
    highlights?: number[];
    meta?: string;
    class?: string;
    style?: string | Record<string, string | number>;
  }>(),
  {
    code: '',
    language: undefined,
    filename: undefined,
    highlights: () => [],
    meta: undefined,
    class: undefined,
    style: undefined,
  },
);

const colorMode = useColorMode();
const lifted = computed(() => props.meta?.split(/\s+/).includes('lifted'));
const diagramSrc = computed(() => {
  if (props.language !== 'mermaid' || !props.code.trim()) return;

  try {
    const colors =
      colorMode.value === 'dark'
        ? { bg: '#18181b', fg: '#fafafa' }
        : { bg: '#ffffff', fg: '#27272a' };
    const svg = renderMermaidSVG(props.code, { ...colors, transparent: true });

    // SVG stays in an image context so diagram content cannot become active page markup.
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  } catch {
    return undefined;
  }
});
</script>

<style>
pre code .line {
  display: block;
  min-height: 1rem;
}
</style>
