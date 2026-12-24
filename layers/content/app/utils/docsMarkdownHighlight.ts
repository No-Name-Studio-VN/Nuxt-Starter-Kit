import { createHighlighterCore, type HighlighterCore } from 'shiki/core';
import { createOnigurumaEngine } from 'shiki/engine/oniguruma';

let highlighter: Promise<HighlighterCore> | undefined;

export function getDocsMarkdownHighlighter() {
  highlighter ??= createHighlighterCore({
    langs: [import('shiki/langs/markdown.mjs')],
    themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark.mjs')],
    engine: createOnigurumaEngine(import('shiki/wasm')),
  }).catch((error: unknown) => {
    highlighter = undefined;
    throw error;
  });
  return highlighter;
}
