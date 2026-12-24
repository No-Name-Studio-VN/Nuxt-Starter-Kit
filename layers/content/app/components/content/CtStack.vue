<script setup lang="ts">
import { Comment, Text, type VNode } from 'vue';
import { docsSectionsKey } from '#layers/content/types/docs-sections';
import ProsePre from './ProsePre.vue';

defineOptions({ inheritAttrs: false });
const slots = defineSlots<{ default?: () => VNode[] }>();
const inDocs = inject(docsSectionsKey, undefined);
const activeTab = shallowRef<string | number>('preview');

function isCode(node: VNode) {
  const { type } = node;
  // MDC stores the original tag on the resolved component, including async prose wrappers.
  const tag = type !== null && typeof type === 'object' && 'tag' in type ? type.tag : type;
  return type === ProsePre || tag === 'pre' || tag === 'prose-pre' || tag === 'ProsePre';
}

function getStack() {
  const nodes = slots.default?.() ?? [];
  return { nodes, example: inDocs ? getExample(nodes) : undefined };
}

function getExample(nodes: VNode[]) {
  const visible = nodes.filter(
    (node) =>
      node.type !== Comment &&
      !(node.type === Text && typeof node.children === 'string' && !node.children.trim()),
  );
  if (visible.length !== 2) return;
  const [preview, code] = visible;
  if (!preview || !code || preview.type === Text || isCode(preview) || !isCode(code)) return;
  return { preview, code };
}
</script>

<template>
  <!-- Read the slot once per render so parent slot updates aren't cached. -->
  <template v-for="({ nodes, example }, index) in [getStack()]" :key="index">
    <Tabs v-if="example" v-model="activeTab" v-bind="$attrs" class="min-w-0 not-first:mt-5">
      <TabsList class="h-8">
        <TabsTrigger value="preview">{{ $t('docs.example_preview') }}</TabsTrigger>
        <TabsTrigger value="code">{{ $t('docs.example_code') }}</TabsTrigger>
      </TabsList>
      <Card class="relative min-w-0 gap-0 overflow-hidden rounded-lg py-0 shadow-xs">
        <TabsContent
          value="preview"
          force-mount
          :hidden="activeTab !== 'preview'"
          class="min-w-0 focus-visible:ring-ring/50 focus-visible:ring-2 focus-visible:ring-inset"
        >
          <component :is="example.preview" :in-stack="true" />
        </TabsContent>
        <TabsContent
          value="code"
          force-mount
          :hidden="activeTab !== 'code'"
          class="min-w-0 focus-visible:ring-ring/50 focus-visible:ring-2 focus-visible:ring-inset"
        >
          <component :is="example.code" :in-stack="true" />
        </TabsContent>
      </Card>
    </Tabs>
    <Card
      v-else
      v-bind="$attrs"
      class="divide-y overflow-hidden py-0 gap-0 rounded-lg bg-card shadow-xs not-first:mt-5"
    >
      <div v-for="(slot, i) in nodes" :key="i">
        <component :is="slot" :in-stack="true" />
      </div>
    </Card>
  </template>
</template>
