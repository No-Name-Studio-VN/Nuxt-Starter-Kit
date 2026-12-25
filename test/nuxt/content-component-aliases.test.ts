import { mountSuspended } from '@nuxt/test-utils/runtime';
import { parseMarkdown } from '@nuxtjs/mdc/runtime';
import { ContentRenderer } from '#components';
import { describe, expect, it, vi } from 'vitest';

describe('content component aliases', () => {
  it('renders short and legacy components inside a short callout', async () => {
    const value = await parseMarkdown(`
::callout
:badge[Short] :ct-badge[Legacy]
::
`);
    const wrapper = await mountSuspended(ContentRenderer, { props: { value } });
    try {
      await vi.waitFor(() => {
        const badges = wrapper.findAll('[data-slot="alert-description"] [data-slot="badge"]');
        expect(badges.map((badge) => badge.text())).toEqual(['Short', 'Legacy']);
      });
    } finally {
      wrapper.unmount();
    }
  });

  it('renders keyboard-key without overriding native kbd', async () => {
    const value = await parseMarkdown('Press <kbd>Ctrl</kbd> and :keyboard-key[K].');
    const wrapper = await mountSuspended(ContentRenderer, { props: { value } });
    try {
      await vi.waitFor(() => {
        const keys = wrapper.findAll('kbd');
        expect(keys.map((key) => key.text())).toEqual(['Ctrl', 'K']);
        expect(wrapper.get('kbd').classes()).toEqual([]);
      });
    } finally {
      wrapper.unmount();
    }
  });
});
