<script setup lang="ts">
import MiniSearch from 'minisearch';
import { motion } from 'motion-v';
import {
  ChevronRightIcon,
  CornerDownLeftIcon,
  LoaderCircleIcon,
  SearchIcon,
  SearchXIcon,
  XIcon,
} from '@lucide/vue';
import CtIcon from '#layers/content/app/components/content/CtIcon.vue';
import { navTargetFromPath } from '#layers/content/app/composables/useContentHelpers';
import { useSearchPaletteMotion } from '#layers/content/app/composables/useSearchPaletteMotion';
import {
  createSearchHighlighter,
  localizeSearchSections,
} from '#layers/content/app/utils/contentSearch';
import { remapBlogContentLink } from '#layers/content/app/utils/blogPaths';
import type { NavigationItem } from '#layers/content/types';
import type {
  SearchPaletteGroup,
  SearchPaletteRow,
  SearchPaletteSection,
} from '#layers/content/types/search-palette';

const store = useSearchDialogStore();
const instanceId = useId();
const listboxId = `${instanceId}-search-options`;
// Header and sidebar triggers can coexist, but only one mounted host opens a palette.
const paletteOwner = useState<string | null>('content-search-palette-owner', () => null);
const open = computed({
  get: () => paletteOwner.value === instanceId && store.open,
  set: store.setOpen,
});
onMounted(() => {
  watch(
    paletteOwner,
    (owner) => {
      if (owner === null) paletteOwner.value = instanceId;
    },
    { immediate: true, flush: 'sync' },
  );
});
onUnmounted(() => {
  if (paletteOwner.value === instanceId) paletteOwner.value = null;
});

const colorMode = useColorMode();
const localePath = useLocalePath();
const { t, locale, defaultLocale, availableLocales, strategy } = useI18n();
const { blogBasePath } = useRuntimeConfig().public;
const otherLocales = availableLocales.filter((code) => code !== defaultLocale);
const { navigation } = useI18nDocs();
const { placeholderDetailed } = useDocsConfig().value.search;
const input = shallowRef('');
const query = computed(() => input.value.trim());
const inputElement = useTemplateRef<HTMLInputElement>('searchInput');
const listContent = useTemplateRef<HTMLElement>('listContent');
const activeIndex = shallowRef(0);
const searching = shallowRef(false);
const results = shallowRef<SearchPaletteRow[]>([]);
let lastPointerX: number | undefined;
let lastPointerY: number | undefined;

useMagicKeys({
  passive: false,
  onEventFired(event) {
    if (paletteOwner.value !== instanceId || event.defaultPrevented || event.isComposing) return;
    if (
      event.type !== 'keydown' ||
      event.key.toLowerCase() !== 'k' ||
      !(event.metaKey || event.ctrlKey)
    )
      return;
    event.preventDefault();
    if (!event.repeat) {
      if (open.value) inputElement.value?.focus({ preventScroll: true });
      else store.setOpen(true);
    }
  },
});

const {
  data: searchSections,
  status: indexStatus,
  execute: loadSections,
} = useAsyncData('search-sections', () => queryCollectionSearchSections('content'), {
  server: false,
  immediate: false,
  deep: false,
});

watch(
  open,
  (isOpen) => {
    if (isOpen) {
      if (indexStatus.value === 'idle' || indexStatus.value === 'error') {
        void loadSections({ dedupe: 'defer' });
      }
    } else {
      input.value = '';
      lastPointerX = undefined;
      lastPointerY = undefined;
    }
  },
  { flush: 'sync' },
);

const publicSections = computed(() => {
  const sections = new Map<string, SearchPaletteSection>();
  for (const section of searchSections.value ?? []) {
    const id = remapBlogContentLink(
      section.id,
      blogBasePath,
      otherLocales,
      strategy === 'no_prefix',
    );
    sections.set(id, id === section.id ? section : { ...section, id });
  }
  return [...sections.values()];
});

const searchIndex = computed(() => {
  const sections = localizeSearchSections(
    publicSections.value,
    locale.value,
    defaultLocale,
    availableLocales,
  );
  const index = new MiniSearch<SearchPaletteSection>({
    fields: ['title', 'content'],
    searchOptions: { prefix: true, fuzzy: 0.2 },
  });
  index.addAll(sections);
  return { index, sections: new Map(sections.map((section) => [section.id, section])) };
});

const navigationIcons = computed(() => {
  const icons = new Map<string, string>();
  function visit(items: NavigationItem[]) {
    for (const item of items) {
      if (typeof item.icon === 'string' && item.icon) icons.set(item.path, item.icon);
      if (item.children) visit(item.children);
    }
  }
  visit(navigation.value ?? []);
  return icons;
});

watch(
  [open, query, locale, searchSections, indexStatus],
  ([isOpen, term, , , status], _, onCleanup) => {
    searching.value = isOpen && !!term && status !== 'error';
    if (!searching.value) {
      results.value = [];
      return;
    }
    if (status !== 'success') return;

    // Invalidated queries cannot publish results after a clear, close, or locale change.
    const timer = setTimeout(() => {
      const { index, sections } = searchIndex.value;
      const highlight = createSearchHighlighter(term);
      const rows: SearchPaletteRow[] = [];
      for (const match of index.search(term)) {
        const id: unknown = match.id;
        const section = typeof id === 'string' ? sections.get(id) : undefined;
        if (!section) continue;
        const icon = navigationIcons.value.get(section.id.split('#', 1)[0] ?? '') ?? 'lucide:file';
        rows.push({
          key: section.id,
          title: highlight(section.title),
          breadcrumb: section.titles.map(highlight),
          preview: section.content ? highlight(section.content) : undefined,
          icon,
          action: { path: section.id },
        });
      }
      results.value = rows;
      searching.value = false;
    }, 200);
    onCleanup(() => clearTimeout(timer));
  },
  { flush: 'sync' },
);

const plainText = createSearchHighlighter('');
const idleGroups = computed<SearchPaletteGroup[]>(() => {
  const groups: SearchPaletteGroup[] = [];
  for (const item of navigation.value ?? []) {
    if (!item.children?.length) continue;
    groups.push({
      key: item.path,
      label: item.title,
      rows: item.children.map((child) => ({
        key: child.path,
        title: plainText(child.title),
        icon: navigationIcons.value.get(child.path) ?? 'lucide:file',
        action: { path: navTargetFromPath(child.path, navigation.value) },
      })),
    });
  }
  groups.push({
    key: 'theme',
    label: t('common.theme'),
    rows: [
      {
        key: 'light',
        title: plainText(t('common.light')),
        icon: 'lucide:sun',
        action: { theme: 'light' },
      },
      {
        key: 'dark',
        title: plainText(t('common.dark')),
        icon: 'lucide:moon',
        action: { theme: 'dark' },
      },
      {
        key: 'system',
        title: plainText(t('common.system')),
        icon: 'lucide:monitor',
        action: { theme: 'auto' },
      },
    ],
  });
  return groups;
});
const groups = computed<SearchPaletteGroup[]>(() => {
  if (!open.value) return [];
  if (!query.value) return idleGroups.value;
  if (!results.value.length) return [];
  return [{ key: 'results', label: t('search.results'), rows: results.value }];
});
const options = computed(() => {
  let index = 0;
  const prefix = query.value ? 'search-result' : 'search-suggestion';
  return groups.value.map((group, groupIndex) => ({
    ...group,
    labelId: `${listboxId}-group-${groupIndex}`,
    rows: group.rows.map((row) => {
      const optionIndex = index++;
      return { ...row, index: optionIndex, id: `${prefix}-${optionIndex}` };
    }),
  }));
});
const flatOptions = computed(() => options.value.flatMap((group) => group.rows));
const activeOption = computed(() =>
  searching.value ? undefined : flatOptions.value[activeIndex.value],
);
const activeId = computed(() => activeOption.value?.id);
const { reduceMotion, frameStyle, highlightStyle, highlightVisible, findActiveRow } =
  useSearchPaletteMotion(listContent, activeId, groups);

watch(
  groups,
  () => {
    activeIndex.value = 0;
  },
  { flush: 'sync' },
);
watch(
  groups,
  () => {
    const viewport = listContent.value?.parentElement;
    if (viewport) viewport.scrollTop = 0;
  },
  { flush: 'post' },
);

const loadError = computed(() => !!query.value && indexStatus.value === 'error');
const statusText = computed(() => {
  if (!query.value) return '';
  if (searching.value) return t('search.loading');
  if (loadError.value) return t('search.unavailable');
  return t('search.result_count', results.value.length);
});

function focusSearch(event: Event) {
  if (!inputElement.value) return;
  event.preventDefault();
  inputElement.value.focus({ preventScroll: true });
}

function clearSearch() {
  input.value = '';
  inputElement.value?.focus({ preventScroll: true });
}

function handleEscape(event: KeyboardEvent) {
  if (event.isComposing || event.repeat) {
    event.preventDefault();
    return;
  }
  if (input.value) {
    // Prevent the dialog's default dismissal; Reka closes on the next Escape.
    event.preventDefault();
    clearSearch();
  }
}

function activate(row: SearchPaletteRow) {
  if (searching.value) return;
  store.setOpen(false);
  if (row.action.path !== undefined)
    void navigateTo(localePath(row.action.path) || row.action.path);
  else colorMode.preference = row.action.theme;
}

function handleKeys(event: KeyboardEvent) {
  if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const length = flatOptions.value.length;
  if (searching.value || !length) return;

  let next: number;
  switch (event.key) {
    case 'ArrowDown':
      next = Math.min(activeIndex.value + 1, length - 1);
      break;
    case 'ArrowUp':
      next = Math.max(activeIndex.value - 1, 0);
      break;
    case 'Home':
      next = 0;
      break;
    case 'End':
      next = length - 1;
      break;
    case 'Enter':
      if (!activeOption.value) return;
      event.preventDefault();
      activate(activeOption.value);
      return;
    default:
      return;
  }
  event.preventDefault();
  activeIndex.value = next;
  void nextTick(() => {
    // Scroll just the palette viewport, never the document or the dialog shell.
    const row = findActiveRow();
    const viewport = listContent.value?.parentElement;
    if (!row || !viewport) return;
    const top = row.offsetTop;
    const bottom = top + row.offsetHeight;
    if (top < viewport.scrollTop) viewport.scrollTop = top;
    else if (bottom > viewport.scrollTop + viewport.clientHeight) {
      viewport.scrollTop = bottom - viewport.clientHeight;
    }
  });
}

function handlePointer(event: PointerEvent, index: number) {
  if (!event.isTrusted || event.pointerType === 'touch' || searching.value) return;
  const moved =
    lastPointerX === undefined
      ? !!(event.movementX || event.movementY)
      : event.clientX !== lastPointerX || event.clientY !== lastPointerY;
  lastPointerX = event.clientX;
  lastPointerY = event.clientY;
  if (moved) activeIndex.value = index;
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent
      :show-close-button="false"
      class="animate-none! overflow-visible border-0 bg-transparent p-0 shadow-none sm:max-w-140"
      @open-auto-focus="focusSearch"
      @escape-key-down="handleEscape"
    >
      <motion.div
        class="bg-background flex min-h-0 max-h-[inherit] origin-top flex-col overflow-hidden rounded-lg border shadow-lg"
        :initial="reduceMotion ? false : { y: 4, opacity: 0 }"
        :animate="{ y: 0, opacity: 1 }"
        :transition="
          reduceMotion
            ? { duration: 0 }
            : {
                y: { type: 'spring', stiffness: 480, damping: 38, mass: 0.8 },
                opacity: { duration: 0.14, ease: 'easeOut' },
              }
        "
      >
        <DialogTitle class="sr-only">{{ $t('common.command_palette') }}</DialogTitle>
        <DialogDescription class="sr-only">{{ $t('search.description') }}</DialogDescription>

        <div
          class="palette-search focus-within:bg-muted flex min-h-13.5 shrink-0 items-center gap-1.5 border-b px-3 transition-colors"
        >
          <span
            class="text-muted-foreground grid size-5.5 shrink-0 place-items-center"
            aria-hidden="true"
          >
            <LoaderCircleIcon
              v-if="searching"
              class="size-4.5 animate-spin motion-reduce:animate-none"
            />
            <SearchIcon v-else class="size-4.5" />
          </span>
          <input
            ref="searchInput"
            v-model="input"
            type="text"
            role="combobox"
            :aria-label="$t('search.document_label')"
            aria-autocomplete="list"
            aria-expanded="true"
            :aria-controls="listboxId"
            :aria-activedescendant="activeId"
            autocapitalize="none"
            autocomplete="off"
            spellcheck="false"
            class="placeholder:text-muted-foreground min-w-0 flex-1 self-stretch px-1 text-base outline-none md:text-sm"
            :placeholder="$t(placeholderDetailed)"
            @keydown="handleKeys"
          />
          <Button v-if="input" type="button" variant="ghost" size="sm" @click="clearSearch">
            {{ $t('search.clear') }}
          </Button>
          <DialogClose as-child>
            <Button type="button" variant="ghost" size="icon-sm" :aria-label="$t('common.close')">
              <Kbd class="palette-escape">Esc</Kbd>
              <XIcon class="palette-close-icon" aria-hidden="true" />
            </Button>
          </DialogClose>
          <Kbd class="palette-shortcut" aria-hidden="true">⌘ K</Kbd>
        </div>

        <motion.div
          class="max-h-85.5 min-h-0 overflow-y-auto overscroll-contain"
          :style="frameStyle"
        >
          <div ref="listContent" class="relative">
            <motion.div
              v-show="highlightVisible"
              aria-hidden="true"
              class="palette-highlight bg-accent pointer-events-none absolute inset-x-2 top-0 rounded-lg"
              :style="highlightStyle"
            />
            <div
              :id="listboxId"
              role="listbox"
              :aria-label="$t('search.options')"
              :aria-busy="searching"
              class="flex flex-col gap-1.5"
              :class="options.length ? 'px-2 py-1.5' : undefined"
            >
              <div
                v-for="group in options"
                :key="group.key"
                role="group"
                :aria-labelledby="group.labelId"
              >
                <div
                  :id="group.labelId"
                  class="palette-group-label text-muted-foreground px-2.5 pt-2 pb-1 text-xs font-medium"
                >
                  {{ group.label }}
                </div>
                <div
                  v-for="row in group.rows"
                  :id="row.id"
                  :key="row.key"
                  role="option"
                  :aria-selected="row.id === activeId"
                  :aria-disabled="searching || undefined"
                  :data-palette-key="row.key"
                  class="palette-row relative flex min-h-9.5 cursor-pointer items-center gap-2.5 px-2.5 py-1.5 select-none"
                  @pointermove="handlePointer($event, row.index)"
                  @mousedown.prevent
                  @click="activate(row)"
                >
                  <CtIcon
                    :name="row.icon"
                    :size="16"
                    class="text-muted-foreground shrink-0"
                    aria-hidden="true"
                  />
                  <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div
                      v-if="row.breadcrumb?.length"
                      class="text-muted-foreground flex min-w-0 items-center gap-0.5 text-xs"
                    >
                      <template v-for="(crumb, i) in row.breadcrumb" :key="i">
                        <ChevronRightIcon v-if="i" class="size-3 shrink-0" aria-hidden="true" />
                        <span class="truncate">
                          <template v-for="(part, j) in crumb" :key="j">
                            <mark v-if="part.matched" class="palette-match">{{ part.text }}</mark>
                            <template v-else>{{ part.text }}</template>
                          </template>
                        </span>
                      </template>
                    </div>
                    <span class="truncate text-sm">
                      <template v-for="(part, i) in row.title" :key="i">
                        <mark v-if="part.matched" class="palette-match">{{ part.text }}</mark>
                        <template v-else>{{ part.text }}</template>
                      </template>
                    </span>
                    <span
                      v-if="row.preview"
                      class="palette-preview text-muted-foreground truncate text-xs"
                    >
                      <template v-for="(part, i) in row.preview" :key="i">
                        <mark v-if="part.matched" class="palette-match">{{ part.text }}</mark>
                        <template v-else>{{ part.text }}</template>
                      </template>
                    </span>
                  </div>
                  <span
                    v-if="row.id === activeId"
                    class="palette-row-hint text-muted-foreground shrink-0"
                    aria-hidden="true"
                  >
                    <CornerDownLeftIcon class="size-3.5" />
                  </span>
                </div>
              </div>
            </div>

            <div
              v-if="!options.length && searching"
              class="text-muted-foreground px-3 py-4 text-center text-xs"
              aria-hidden="true"
            >
              {{ $t('search.loading') }}
            </div>
            <Empty v-else-if="!options.length" class="px-3 pt-6 pb-7">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <SearchXIcon aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>
                  {{ $t(loadError ? 'search.unavailable' : 'errors.no_result') }}
                </EmptyTitle>
                <EmptyDescription>
                  {{ $t(loadError ? 'search.try_again' : 'search.no_results_description') }}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        </motion.div>

        <div
          class="palette-footer text-muted-foreground flex min-h-10 shrink-0 items-center gap-3 border-t px-3 text-xs"
          aria-hidden="true"
        >
          <span class="flex items-center gap-1.5 whitespace-nowrap">
            <span class="flex gap-0.5"><Kbd>↑</Kbd><Kbd>↓</Kbd></span>
            {{ $t('search.navigate') }}
          </span>
          <span class="flex items-center gap-1.5 whitespace-nowrap">
            <Kbd>↵</Kbd>
            {{ $t('search.open') }}
          </span>
          <span class="palette-last-hint flex items-center gap-1.5 whitespace-nowrap">
            <Kbd>Esc</Kbd>
            {{ $t(input ? 'search.clear' : 'common.close') }}
          </span>
        </div>
        <p role="status" aria-live="polite" aria-atomic="true" class="sr-only">{{ statusText }}</p>
      </motion.div>
    </DialogContent>
  </Dialog>
</template>

<style scoped>
.palette-close-icon {
  display: none;
}

.palette-match {
  background: transparent;
  color: var(--foreground);
  font-weight: 600;
}

@media (max-width: 480px) {
  .palette-shortcut,
  .palette-preview,
  .palette-row-hint {
    display: none;
  }

  .palette-row {
    gap: 0.5rem;
  }

  .palette-highlight {
    inset-inline: 0.375rem;
  }

  .palette-footer {
    gap: 0.5rem;
    padding-inline: 0.5rem;
  }
}

@media (max-width: 420px) {
  .palette-escape {
    display: none;
  }

  .palette-close-icon {
    display: block;
  }

  .palette-search {
    gap: 0.125rem;
    padding-inline: 0.5rem;
  }
}

@media (max-width: 340px) {
  .palette-last-hint {
    display: none;
  }

  .palette-row,
  .palette-group-label {
    padding-inline: 0.375rem;
  }
}
</style>
