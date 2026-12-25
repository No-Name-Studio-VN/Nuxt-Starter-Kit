<template>
  <CtAlert :icon :to :target>
    <slot />
  </CtAlert>
</template>

<script setup lang="ts">
import type { Target } from '#layers/content/types';

defineProps<{
  icon?: string;
  to?: string;
  target?: Target;
}>();
</script>
