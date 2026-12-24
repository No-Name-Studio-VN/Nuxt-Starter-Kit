import type { InjectionKey } from 'vue';

export const docsSectionsKey: InjectionKey<Map<string, () => boolean>> = Symbol('docs-sections');
