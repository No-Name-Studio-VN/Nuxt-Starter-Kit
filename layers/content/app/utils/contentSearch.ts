import type { SearchHighlightPart } from '#layers/content/types/search-palette';
import { hasContentLocalePrefix, stripContentLocalePrefix } from './contentPaths';

export function createSearchHighlighter(query: string): (text: string) => SearchHighlightPart[] {
  const terms = query.trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return (text) => [{ text, matched: false }];

  const escaped = terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  // The capture group keeps matches at odd indices; callers render all parts as text.
  const pattern = new RegExp(`(${escaped.join('|')})`, 'gi');
  return (text) =>
    text.split(pattern).map((part, index) => ({ text: part, matched: index % 2 === 1 }));
}

export function localizeSearchSections<T extends { id: string }>(
  sections: T[],
  locale: string,
  defaultLocale: string,
  availableLocales: readonly string[],
): T[] {
  const otherLocales = availableLocales.filter((code) => code !== defaultLocale);
  const translated: T[] = [];
  const defaults: T[] = [];
  const translatedPaths = new Set<string>();

  for (const section of sections) {
    const path = section.id.split('#', 1)[0] ?? '';
    if (locale !== defaultLocale && hasContentLocalePrefix(path, locale)) {
      const unprefixed = stripContentLocalePrefix(path, locale);
      translatedPaths.add(unprefixed);
      translated.push({ ...section, id: unprefixed + section.id.slice(path.length) });
    } else if (!otherLocales.some((code) => hasContentLocalePrefix(path, code))) {
      defaults.push(section);
    }
  }

  // A translated page can have different headings, so don't index default anchors for it.
  return [
    ...defaults.filter((section) => !translatedPaths.has(section.id.split('#', 1)[0] ?? '')),
    ...translated,
  ];
}
