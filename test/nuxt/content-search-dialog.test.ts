import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime';
import { beforeAll, expect, it, vi } from 'vitest';
import SearchDialog from '#layers/content/app/components/layout/SearchDialog.vue';

beforeAll(() => {
  const animate = Element.prototype.animate;
  const spy = vi.spyOn(Element.prototype, 'animate').mockImplementation(function (
    this: Element,
    ...args: Parameters<Element['animate']>
  ) {
    const animation = animate.apply(this, args);
    // Motion can cancel native animations on teardown without awaiting `finished`.
    void animation.finished.catch((error: unknown) => {
      if (
        !(error instanceof DOMException) ||
        error.name !== 'AbortError' ||
        error.message !== 'The animation was canceled.'
      ) {
        throw error;
      }
    });
    return animation;
  });
  return () => spy.mockRestore();
});

mockNuxtImport('queryCollectionSearchSections', () => async () => [
  {
    id: '/docs/search',
    title: 'Guide & reference',
    titles: ['Guide <example>'],
    content: 'Read the <em>GUIDE</em> & learn.',
    level: 2,
  },
  {
    id: '/docs/search-details',
    title: 'Learning details',
    titles: ['Details'],
    content: 'Learn more from these notes.',
    level: 2,
  },
]);

it('highlights matching search text without interpreting result text as markup', async () => {
  const store = useSearchDialogStore();
  store.setOpen(true);
  const wrapper = await mountSuspended(SearchDialog, { attachTo: document.body });
  try {
    const input = document.querySelector<HTMLInputElement>('[role="dialog"] input');
    if (!input) throw new Error('Search input is missing');
    input.value = 'guide';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const result = await vi.waitFor(() => {
      const element = document.getElementById('search-result-0');
      if (!element) throw new Error('Search result is missing');
      return element;
    });
    expect(result.textContent).toContain('Guide <example>');
    expect(result.textContent).toContain('Read the <em>GUIDE</em> & learn.');
    expect(result.querySelector('em')).toBeNull();
    expect(Array.from(result.querySelectorAll('mark'), (mark) => mark.textContent)).toEqual([
      'Guide',
      'Guide',
      'GUIDE',
    ]);
  } finally {
    wrapper.unmount();
    store.setOpen(false);
  }
});

it('keeps focus on the combobox while moving across the result options', async () => {
  const store = useSearchDialogStore();
  store.setOpen(true);
  const wrapper = await mountSuspended(SearchDialog, { attachTo: document.body });
  try {
    const input = document.querySelector<HTMLInputElement>('[role="combobox"]');
    if (!input) throw new Error('Search combobox is missing');
    input.focus();
    input.value = 'learn';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    const listbox = document.getElementById(input.getAttribute('aria-controls') ?? '');
    expect(listbox?.getAttribute('role')).toBe('listbox');
    await vi.waitFor(() => {
      expect(listbox?.querySelectorAll('[role="option"]')).toHaveLength(2);
      expect(input.getAttribute('aria-activedescendant')).toBe('search-result-0');
    });

    for (const { key, index } of [
      { key: 'ArrowDown', index: 1 },
      { key: 'ArrowUp', index: 0 },
      { key: 'End', index: 1 },
      { key: 'Home', index: 0 },
    ]) {
      input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      await vi.waitFor(() => {
        expect(input.getAttribute('aria-activedescendant')).toBe(`search-result-${index}`);
        expect(listbox?.querySelector('[aria-selected="true"]')?.id).toBe(`search-result-${index}`);
      });
    }
    expect(document.activeElement).toBe(input);
  } finally {
    wrapper.unmount();
    store.setOpen(false);
  }
});

it('clears a nonempty query on Escape before closing on the next Escape', async () => {
  const store = useSearchDialogStore();
  store.setOpen(true);
  const wrapper = await mountSuspended(SearchDialog, { attachTo: document.body });
  try {
    const input = document.querySelector<HTMLInputElement>('[role="combobox"]');
    if (!input) throw new Error('Search combobox is missing');
    input.value = 'guide';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const escape = () =>
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
      );
    escape();
    await vi.waitFor(() => expect(input.value).toBe(''));
    expect(store.open).toBe(true);
    expect(document.activeElement).toBe(input);
    escape();
    await vi.waitFor(() => expect(store.open).toBe(false));
  } finally {
    wrapper.unmount();
    store.setOpen(false);
  }
});
