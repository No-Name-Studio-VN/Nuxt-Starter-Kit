import { defaultDocument, useEventListener } from '@vueuse/core';
import type { Ref } from 'vue';
import { docsSectionsKey } from '#layers/content/types/docs-sections';

export function useDocsSections(article: Readonly<Ref<HTMLElement | null>>, routePath: string) {
  const revealById = new Map<string, () => boolean>();
  provide(docsSectionsKey, revealById);
  if (import.meta.server) return;

  function revealHash(hash: string) {
    if (!hash || !article.value) return;

    // Router hashes may already be decoded; native links may still be encoded.
    const id = hash.slice(1);
    let heading = document.getElementById(id);
    if (!heading) {
      try {
        heading = document.getElementById(decodeURIComponent(id));
      } catch {
        return;
      }
    }
    if (!heading || !article.value.contains(heading)) return;

    let revealed = false;
    // Start above the target: navigating to a section's own heading need not open its body.
    for (let ancestor = heading.parentElement; ancestor; ancestor = ancestor.parentElement) {
      if (ancestor === article.value) break;
      if (ancestor.hasAttribute('data-docs-section-body')) {
        if (revealById.get(ancestor.id)?.()) revealed = true;
      }
    }
    if (revealed) return heading;
  }

  const router = useRouter();
  const unregister = router.beforeEach(async (to) => {
    if (to.path === routePath && revealHash(to.hash)) await nextTick();
  });
  onScopeDispose(unregister);

  const pendingClicks = new WeakMap<MouseEvent, [string, HTMLElement]>();
  // Reveal before RouterLink handles the click: duplicate navigations skip guards.
  useEventListener(
    defaultDocument,
    'click',
    (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== '_self')) return;
      if (link.hasAttribute('download') || router.currentRoute.value.path !== routePath) return;
      if (
        link.origin !== location.origin ||
        link.pathname !== location.pathname ||
        link.search !== location.search
      )
        return;

      const heading = revealHash(link.hash);
      if (heading) pendingClicks.set(event, [link.hash, heading]);
    },
    { capture: true },
  );

  useEventListener(window, 'click', async (event) => {
    const pending = pendingClicks.get(event);
    if (!pending || event.defaultPrevented || !event.cancelable) return;

    // RouterLink already canceled its default action. Only defer native scrolling.
    event.preventDefault();
    const [hash, heading] = pending;
    const href = location.href;
    await nextTick();
    if (location.href !== href || !article.value?.contains(heading)) return;

    if (location.hash === hash) heading.scrollIntoView();
    else location.hash = hash;
  });

  useEventListener(window, 'hashchange', async (event) => {
    if (event.newURL !== location.href || new URL(event.oldURL).pathname !== location.pathname)
      return;
    if (router.currentRoute.value.path !== routePath) return;

    const heading = revealHash(location.hash);
    if (!heading) return;
    await nextTick();
    if (event.newURL !== location.href || !article.value?.contains(heading)) return;

    // If popstate already handed this URL to the router, its scroll owns the correction.
    const history = router.options.history;
    if (new URL(history.createHref(history.location), location.href).href !== event.newURL) {
      heading.scrollIntoView();
    }
  });
}
