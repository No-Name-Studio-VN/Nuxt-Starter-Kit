import { describe, expect, it } from 'vitest';
import {
  formatDocsMarkdown,
  normalizeDocsMarkdown,
  renderDocsMarkdown,
  resolveDocsMarkdownPaths,
  resolveDocsMarkdownRequestPath,
  resolveRawDocsMarkdownPaths,
} from '../../../layers/content/app/utils/docsMarkdown';

describe('docs Markdown', () => {
  it('removes only the opening YAML and includes the page heading and description', () => {
    const source =
      '---\r\ntitle: Example\r\nbadges: []\r\n---\r\n\r\n## First\n\n---\n\n```yaml\nsource: keep\n```\n';

    expect(formatDocsMarkdown(source, 'Example', 'A description.')).toBe(
      '# Example\n\nA description.\n\n## First\n\n---\n\n```yaml\nsource: keep\n```\n',
    );
  });

  it('does not repeat the leading heading or its description', () => {
    expect(formatDocsMarkdown('# Example\n\nIntro.\n\n## Usage', 'Example', 'Intro.')).toBe(
      '# Example\n\nIntro.\n\n## Usage\n',
    );
  });

  it('does not repeat a formatted opening paragraph as an inferred description', async () => {
    const source = '# **Installation**\n\nStart with **Nuxt** and `npm`.\n';

    expect(await renderDocsMarkdown(source, 'Install')).toBe(source);
  });

  it('reads explicit metadata from BOM-prefixed CRLF Markdown', async () => {
    const source =
      '\uFEFF---\r\ntitle: Installation\r\ndescription: Get started.\r\n---\r\n\r\nStart with **Nuxt**.\r\n';

    expect(await renderDocsMarkdown(source, 'Install')).toBe(
      '# Installation\n\nGet started.\n\nStart with **Nuxt**.\n',
    );
  });

  it('uses the fallback title when the document has no title or opening H1', async () => {
    expect(await renderDocsMarkdown('Start with **Nuxt**.\n', 'Install')).toBe(
      '# Install\n\nStart with **Nuxt**.\n',
    );
  });

  it('normalizes dev requests with or without the app base path', () => {
    const localizedPath = '/kit/vi/docs/c%C3%A0i-%C4%91%E1%BA%B7t.md';

    expect(resolveDocsMarkdownRequestPath(localizedPath, '/kit/')).toBe('/vi/docs/cài-đặt.md');
    expect(resolveDocsMarkdownRequestPath('/vi/docs/install.md', '/kit/')).toBe(
      '/vi/docs/install.md',
    );
    expect(resolveDocsMarkdownRequestPath('/kit-extra/docs/install.md', '/kit/')).toBe(
      '/kit-extra/docs/install.md',
    );
    expect(resolveDocsMarkdownRequestPath('/docs/install.md', '/')).toBe('/docs/install.md');
    expect(resolveDocsMarkdownRequestPath('/kit/docs/%ZZ.md', '/kit/')).toBeUndefined();
  });

  it('preserves leading indentation in a Markdown code block', () => {
    expect(formatDocsMarkdown('# Example\n\n    npm install\n', 'Example')).toBe(
      '# Example\n\n    npm install\n',
    );
  });

  it('prefers translations, falls back to the default, and keeps translated-only pages local', () => {
    const sources = new Map([
      ['/docs/install', 'en-install'],
      ['/vi/docs/install', 'vi-install'],
      ['/docs/setup', 'en-setup'],
      ['/vi/docs/first-steps', 'vi-first-steps'],
      ['/blogs/docs', 'not-a-doc'],
    ]);

    expect(resolveDocsMarkdownPaths(sources, ['', '/vi'])).toEqual(
      new Map([
        ['/docs/install.md', 'en-install'],
        ['/docs/setup.md', 'en-setup'],
        ['/vi/docs/install.md', 'vi-install'],
        ['/vi/docs/setup.md', 'en-setup'],
        ['/vi/docs/first-steps.md', 'vi-first-steps'],
      ]),
    );
  });

  it('preserves raw frontmatter, MDC, code annotations, and surrounding whitespace', () => {
    const source =
      '\uFEFF---\r\ntitle: Example\r\n---\r\n\r\n::callout\r\n  Keep this.  \r\n::\r\n\r\n```ts\r\nvalue // [!code focus]\r\n```\r\n\r\n';

    expect(normalizeDocsMarkdown(source)).toBe(
      '---\ntitle: Example\n---\n\n::callout\n  Keep this.  \n::\n\n```ts\nvalue // [!code focus]\n```\n\n',
    );
  });

  it('derives raw aliases from the same localized Markdown allowlist', () => {
    const sources = new Map([
      ['/docs/install', 'default-install'],
      ['/docs/setup', 'default-setup'],
      ['/vi/docs/install', 'localized-install'],
      ['/blogs/sample', 'not-a-doc'],
    ]);

    expect(resolveRawDocsMarkdownPaths(resolveDocsMarkdownPaths(sources, ['', '/vi']))).toEqual(
      new Map([
        ['/docs/install.raw.md', 'default-install'],
        ['/docs/setup.raw.md', 'default-setup'],
        ['/vi/docs/install.raw.md', 'localized-install'],
        ['/vi/docs/setup.raw.md', 'default-setup'],
      ]),
    );
  });

  it('rejects a raw asset that would overwrite a formatted Markdown asset', () => {
    const formatted = new Map([
      ['/docs/install.raw.md', 'another-doc'],
      ['/docs/install.md', 'install'],
    ]);

    expect(() => resolveRawDocsMarkdownPaths(formatted)).toThrow('/docs/install.raw.md');
  });
});
