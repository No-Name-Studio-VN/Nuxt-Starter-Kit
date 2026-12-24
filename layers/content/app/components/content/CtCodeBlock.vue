<script setup lang="ts">
import type { BuiltinLanguage } from 'shiki';
import { ChevronDownIcon } from '@lucide/vue';
import { AnimatePresence, motion, useReducedMotion, type $Transition } from 'motion-v';
import { useFileIcon } from '~/composables/useFileIcon';
import CtIcon from './CtIcon.vue';

const props = withDefaults(
  defineProps<{
    code?: string;
    language?: BuiltinLanguage;
    filename?: string;
    inGroup?: boolean;
    inTree?: boolean;
    inStack?: boolean;
    highlights?: number[];
    meta?: string;
    height?: number;
    maxLines?: number;
    preserveSource?: boolean;
  }>(),
  {
    code: '',
    language: undefined,
    filename: undefined,
    inGroup: false,
    inTree: false,
    inStack: false,
    highlights: undefined,
    meta: undefined,
    height: undefined,
    maxLines: undefined,
    preserveSource: false,
  },
);

const { t } = useI18n();
const sourceId = useId();
const expanded = shallowRef(false);
const reducedMotion = useReducedMotion();

const parsedMeta = computed(() => {
  const split = props.meta?.split(/\s+/) ?? [];
  const params = new Map<string, string | undefined>();

  for (const param of split) {
    const [key, val] = param.split('=');
    if (key === undefined) continue;
    params.set(key, val);
  }

  return params;
});

const title = computed(() => props.filename || t('docs.source_code'));
const displayLanguage = computed(() => props.language?.trim().toLowerCase().replace(/^\./, ''));
const icon = computed(
  () =>
    parsedMeta.value.get('icon') ||
    useFileIcon(displayLanguage.value ?? '') ||
    useFileIcon(props.filename ?? '') ||
    'lucide:file-code',
);

// Markdown adds a final newline to the copyable source, not another rendered line.
const lineCount = computed(() => {
  if (!props.code) return 0;
  return props.code.replace(/(?:\r\n|\r|\n)$/, '').split(/\r\n|\r|\n/).length;
});
const lineLimit = computed(() => {
  const value = props.maxLines ?? Number(parsedMeta.value.get('maxLines'));
  return Number.isFinite(value) && value > 0 ? Math.max(1, Math.floor(value)) : 0;
});
const legacyCollapse = computed(() => parsedMeta.value.has('collapse'));
const exceedsLineLimit = computed(() => lineLimit.value > 0 && lineCount.value > lineLimit.value);
const collapsible = computed(() => legacyCollapse.value || exceedsLineLimit.value);
const fixedHeight = computed(() => {
  const value = props.height || Number(parsedMeta.value.get('height'));
  return Number.isFinite(value) && value >= 0 ? value : undefined;
});

const lineHeight = 1.25;
const blockPadding = 0.75;
const viewportHeight = computed(() => {
  if (!collapsible.value || expanded.value) return 'auto';
  if (legacyCollapse.value && fixedHeight.value !== undefined) return fixedHeight.value;
  if (exceedsLineLimit.value) return `${blockPadding + lineLimit.value * lineHeight}rem`;
  return 'auto';
});

const showAll = computed(() => t('docs.show_all_code_lines', { count: lineCount.value }));
const showFewer = computed(() => t('docs.show_fewer_code_lines'));
const toggleLabel = computed(() => (expanded.value ? showFewer.value : showAll.value));

const heightTransition = computed<$Transition>(() =>
  reducedMotion.value ? { duration: 0 } : { type: 'spring', stiffness: 280, damping: 32 },
);
const textEnter = { opacity: 0, y: '0.3em', filter: 'blur(3px)' };
const textVisible = { opacity: 1, y: '0em', filter: 'blur(0px)' };
const textExit = { opacity: 0, y: '-0.3em', filter: 'blur(3px)', transition: { duration: 0.12 } };
</script>

<template>
  <ClientOnly>
    <Card
      class="bg-card min-w-0 gap-0 overflow-hidden rounded-lg border-border/70 py-0 shadow-none not-first:mt-5 not-last:mb-5"
      :class="[
        (inGroup || inTree) && 'mb-0 rounded-t-none border-none',
        inStack && 'mb-0 rounded-none border-none',
      ]"
    >
      <div
        v-if="!inGroup || !filename"
        class="bg-muted/30 flex min-w-0 items-center gap-3 border-b border-border/70 px-3 py-1.5 text-sm"
      >
        <CtIcon :name="icon" class="text-muted-foreground shrink-0" aria-hidden="true" />
        <span class="relative min-w-0" :title="title">
          <span v-if="reducedMotion" class="block truncate">{{ title }}</span>
          <template v-else>
            <span class="invisible block truncate" aria-hidden="true">{{ title }}</span>
            <span class="absolute inset-0" aria-hidden="true">
              <AnimatePresence :initial="false">
                <motion.span
                  :key="title"
                  class="absolute inset-0 truncate"
                  :initial="textEnter"
                  :animate="textVisible"
                  :exit="textExit"
                  :transition="{ duration: 0.22 }"
                >
                  {{ title }}
                </motion.span>
              </AnimatePresence>
            </span>
            <span class="sr-only">{{ title }}</span>
          </template>
        </span>
        <span
          v-if="displayLanguage"
          class="text-muted-foreground min-w-0 truncate text-xs tracking-tight"
        >
          {{ displayLanguage }}
        </span>
        <CtCodeCopy :code :preserve-source="preserveSource" class="ml-auto shrink-0" />
      </div>

      <!-- Keep the horizontal scrollbar outside the animated vertical clip. -->
      <div
        :id="sourceId"
        :style="{
          height: !collapsible && fixedHeight !== undefined ? `${fixedHeight}px` : undefined,
        }"
        class="focus-visible:ring-ring/50 overflow-x-auto text-sm scrollbar-thin focus-visible:ring-2 focus-visible:ring-inset focus-visible:outline-none"
        :class="[
          !collapsible && fixedHeight !== undefined ? 'overflow-y-auto' : 'overflow-y-hidden',
          parsedMeta.has('line-numbers') && 'show-line-number',
        ]"
        role="region"
        :aria-label="title"
        tabindex="0"
      >
        <motion.div
          :initial="false"
          :animate="{ height: viewportHeight }"
          :transition="heightTransition"
          class="overflow-y-clip"
        >
          <div
            class="code-source"
            :style="{ lineHeight: `${lineHeight}rem`, paddingBlock: `${blockPadding}rem` }"
          >
            <slot />
          </div>
        </motion.div>
      </div>

      <div v-if="collapsible" class="flex justify-center border-t border-border/70 px-3 py-1.5">
        <Button
          size="sm"
          variant="ghost"
          type="button"
          :aria-expanded="expanded"
          :aria-controls="sourceId"
          :aria-label="toggleLabel"
          @click="expanded = !expanded"
        >
          <span class="relative grid" aria-hidden="true">
            <span class="invisible col-start-1 row-start-1">{{ showAll }}</span>
            <span class="invisible col-start-1 row-start-1">{{ showFewer }}</span>
            <span v-if="reducedMotion" class="absolute inset-0">{{ toggleLabel }}</span>
            <AnimatePresence v-else :initial="false">
              <motion.span
                :key="toggleLabel"
                class="absolute inset-0"
                :initial="textEnter"
                :animate="textVisible"
                :exit="textExit"
                :transition="{ duration: 0.22 }"
              >
                {{ toggleLabel }}
              </motion.span>
            </AnimatePresence>
          </span>
          <motion.span
            class="inline-flex shrink-0"
            aria-hidden="true"
            :initial="false"
            :animate="{ rotate: expanded ? 180 : 0 }"
            :transition="heightTransition"
          >
            <ChevronDownIcon data-icon="inline-end" />
          </motion.span>
        </Button>
      </div>
    </Card>
  </ClientOnly>
</template>

<style>
.fade-enter-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.shiki .line.highlight {
  background-color: hsl(var(--muted));
}

.code-source pre {
  min-width: max-content;
}

.code-source .shiki .line {
  display: block;
  min-height: 1rem;
}

.code-source .shiki .line,
.code-source pre:not(.shiki) {
  padding-inline: 0.75rem;
}

.has-diff .line::before,
.show-line-number .line::before {
  font-size: var(--text-sm);
  line-height: var(--tw-leading, var(--text-xs--line-height));
  width: calc(var(--spacing) * 5);
  display: inline-block;
  text-align: right;
  margin-right: calc(var(--spacing) * 4);
  color: hsl(var(--muted-foreground));
}

.show-line-number .line:not(.diff)::before {
  font-size: var(--text-xs);
  content: attr(line);
}

.has-diff:not(.show-line-number > .has-diff) .line:not(.diff)::before {
  font-size: var(--text-sm);
  content: '';
}

.diff.add {
  background-color: color-mix(in oklab, var(--color-green-500) 15%, transparent) !important;
}

.diff.remove {
  background-color: color-mix(in oklab, var(--color-red-500) 15%, transparent) !important;
}

.diff.add.line::before {
  font-size: var(--text-sm);
  color: var(--color-green-600);
  content: '+';
}

.diff.remove.line::before {
  font-size: var(--text-sm);
  color: var(--color-red-600);
  content: '-';
}

.highlighted.warning {
  background-color: color-mix(in oklab, var(--color-yellow-500) 15%, transparent) !important;
}

.highlighted.error {
  background-color: color-mix(in oklab, var(--color-red-500) 15%, transparent) !important;
}

.has-focused .line:not(.focused) {
  opacity: 0.5;
  filter: blur(0.095rem);
  transition:
    filter 0.35s,
    opacity 0.35s;
}

.has-focused:hover .line:not(.focused) {
  opacity: 1;
  filter: blur(0);
}
</style>
