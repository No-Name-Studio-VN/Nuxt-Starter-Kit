import { createSharedComposable, useStorage } from '@vueuse/core';

function readSavedPaths(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return [
      ...new Set(
        value.filter((path): path is string => typeof path === 'string' && isSavableDocsPath(path)),
      ),
    ];
  } catch {
    return [];
  }
}

export function isSavableDocsPath(path: string): boolean {
  return (
    path !== '/docs/saved' && /^\/docs(?:\/[\p{L}\p{N}_-]+(?:\.[\p{L}\p{N}_-]+)*)*$/u.test(path)
  );
}

export const useSavedDocs = createSharedComposable(() => {
  const paths = useStorage<string[]>('docs:saved-pages', [], undefined, {
    initOnMounted: true,
    shallow: true,
    writeDefaults: false,
    deep: false,
    serializer: { read: readSavedPaths, write: (value) => JSON.stringify(value) },
  });

  function remove(path: string) {
    paths.value = paths.value.filter((savedPath) => savedPath !== path);
  }

  function toggle(path: string) {
    if (!isSavableDocsPath(path)) return;
    if (paths.value.includes(path)) remove(path);
    else paths.value = [path, ...paths.value];
  }

  return { savedPaths: readonly(paths), remove, toggle };
});
