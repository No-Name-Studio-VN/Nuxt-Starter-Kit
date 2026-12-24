<template>
  <Button ref="checkIconRef" variant="outline" class="h-7 gap-1.5 px-2" @click="handleClick">
    <!-- Both states share one grid cell so the widest label sets the button width. -->
    <span class="grid" aria-hidden="true">
      <motion.span
        v-for="(state, key) in copyStates"
        :key="key"
        class="col-start-1 row-start-1 inline-flex items-center gap-1.5"
        :initial="false"
        :animate="{
          opacity: key === copyState ? 1 : 0,
          y: reducedMotion || key === copyState ? 0 : state.offset,
        }"
        :transition="{ duration: reducedMotion ? 0 : 0.15 }"
      >
        <component :is="state.icon" class="text-muted-foreground" />
        {{ state.label }}
      </motion.span>
    </span>
    <span class="sr-only" :aria-live="preserveSource ? 'polite' : undefined">{{
      copyStates[copyState].label
    }}</span>
  </Button>
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner';
import { ClipboardCopyIcon, CheckIcon } from '@lucide/vue';
import { motion, useReducedMotion } from 'motion-v';

const { code, preserveSource } = defineProps<{
  code: string;
  preserveSource?: boolean;
}>();

const { t, te } = useI18n();
const config = useDocsConfig();

const { copy } = useClipboard({ source: code, legacy: true });
const copied = ref(false);
const reducedMotion = useReducedMotion();

const copyState = computed(() => (copied.value ? 'copied' : 'idle'));
const copyStates = computed(() => ({
  idle: {
    label: t('docs.actions.copy'),
    icon: ClipboardCopyIcon,
    offset: -3,
  },
  copied: {
    label: t('docs.actions.copied'),
    icon: CheckIcon,
    offset: 3,
  },
}));

async function handleClick() {
  const text = preserveSource
    ? code
    : code.replaceAll(/\s*\/\/\s*\[!code (focus|\+\+|--|error|warning)\]/g, '');
  await copy(text);
  copied.value = true;

  const { codeCopyToast, codeCopyToastText: message } = config.value.main;
  if (codeCopyToast) {
    toast({
      description: te(message) ? t(message) : message,
    });
  }
}

const checkIconRef = useTemplateRef('checkIconRef');
onClickOutside(checkIconRef, () => {
  copied.value = false;
});
</script>
