/**
 * Nuxt Module: Content Prerender
 *
 * Automatically discovers all content .md files and registers them
 * as prerender routes so they are generated as static HTML at build time.
 * This is critical for Cloudflare Workers free plan (10ms CPU limit)
 * where SSR is too expensive.
 */

import { addDevServerHandler, defineNuxtModule } from '@nuxt/kit';
import { existsSync, readdirSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { defaultLocale, locales } from '../../../../i18n-constants';
import { isContentPathWithin } from '../utils/contentPaths';
import {
  normalizeDocsMarkdown,
  renderDocsMarkdown,
  resolveDocsMarkdownPaths,
  resolveDocsMarkdownRequestPath,
  resolveRawDocsMarkdownPaths,
} from '../utils/docsMarkdown';
import {
  BLOG_CONTENT_PATH,
  blogLocaleCodes,
  blogPublicPath,
  parseBlogContentPath,
} from '../utils/blogPaths';

/**
 * Recursively find all .md files in a directory
 */
function findMarkdownFiles(dir: string, files: string[] = []): string[] {
  if (!existsSync(dir)) return files;

  try {
    const entries = readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        findMarkdownFiles(fullPath, files);
      } else if (entry.isFile() && entry.name.endsWith('.md')) {
        files.push(fullPath);
      }
    }
  } catch {
    // Skip directories we can't access
  }

  return files;
}

/**
 * Convert a content file path to URL path
 * e.g. content/1.products/1.nuxt-starter-kit/1.getting-started/1.introduction.md
 *   -> /products/nuxt-starter-kit/getting-started/introduction
 */
function contentFileToUrlPath(filePath: string, contentDir: string): string {
  let relativePath = filePath.replace(contentDir, '').replace(/\\/g, '/');

  // Remove .md extension
  relativePath = relativePath.replace(/\.md$/, '');

  // Split into segments and clean each one
  const segments = relativePath.split('/').filter(Boolean);
  const cleanSegments = segments.map((segment) => {
    // Remove numeric prefix (e.g., "1.products" -> "products")
    return segment.replace(/^\d+\./, '');
  });

  // Handle index files — remove "index" from the path
  if (cleanSegments.length > 0 && cleanSegments[cleanSegments.length - 1] === 'index') {
    cleanSegments.pop();
  }

  return '/' + cleanSegments.join('/');
}

export default defineNuxtModule({
  meta: {
    name: 'content-prerender',
    configKey: 'contentPrerender',
  },

  defaults: {
    enabled: true,
  },

  setup(options, nuxt) {
    const contentDir = join(nuxt.options.rootDir, 'content');

    function getMarkdownAssets() {
      const i18n = nuxt.options.i18n;
      const strategy = i18n?.strategy;
      const primary = i18n?.defaultLocale || defaultLocale;
      const codes = blogLocaleCodes(i18n?.locales ?? locales);
      const localized = codes.filter((code) => code !== primary);
      const prefixes =
        strategy === 'no_prefix'
          ? ['']
          : [
              ...(strategy === 'prefix' ? [] : ['']),
              ...(strategy === 'prefix' || strategy === 'prefix_and_default'
                ? codes
                : localized
              ).map((code) => `/${code}`),
            ];
      const sources = new Map<string, string>();
      for (const dir of [
        join(contentDir, 'docs'),
        ...localized.map((code) => join(contentDir, code, 'docs')),
      ]) {
        for (const file of findMarkdownFiles(dir)) {
          const path = contentFileToUrlPath(file, contentDir);
          if (/^(?:\/[\p{L}\p{N}_-]+(?:\.[\p{L}\p{N}_-]+)*)+$/u.test(path)) sources.set(path, file);
        }
      }
      const formatted = resolveDocsMarkdownPaths(sources, prefixes);
      return { formatted, raw: resolveRawDocsMarkdownPaths(formatted) };
    }

    function renderMarkdown(file: string, source: string) {
      const slug = contentFileToUrlPath(file, contentDir).split('/').at(-1) ?? '';
      const fallbackTitle = slug.replace(
        /(^|-)(\p{L})/gu,
        (_, separator: string, letter: string) => `${separator ? ' ' : ''}${letter.toUpperCase()}`,
      );
      return renderDocsMarkdown(source, fallbackTitle);
    }

    if (nuxt.options.dev) {
      addDevServerHandler({
        handler: {
          nitro2: async (event) => {
            const path = event.path.split('?')[0] ?? '';
            const method = event.method;
            if (!path.endsWith('.md') || (method !== 'GET' && method !== 'HEAD')) return;
            const decoded = resolveDocsMarkdownRequestPath(path, nuxt.options.app.baseURL);
            if (!decoded) return;
            // Never resolve a filesystem path from user input. Only enumerated docs can match.
            const { formatted, raw } = getMarkdownAssets();
            const rawFile = raw.get(decoded);
            const file = rawFile ?? formatted.get(decoded);
            if (!file) return;
            const source = await readFile(file, 'utf8');
            const markdown = rawFile
              ? normalizeDocsMarkdown(source)
              : await renderMarkdown(file, source);
            event.node.res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            event.node.res.setHeader('X-Content-Type-Options', 'nosniff');
            return method === 'HEAD' ? '' : markdown;
          },
        },
      });
    } else {
      nuxt.hook('nitro:build:public-assets', async (nitro) => {
        const { formatted, raw } = getMarkdownAssets();
        const sources = new Map<string, Promise<string>>();
        const rendered = new Map<string, Promise<string>>();

        function readSource(file: string) {
          let source = sources.get(file);
          if (!source) {
            source = readFile(file, 'utf8');
            sources.set(file, source);
          }
          return source;
        }

        async function writeAsset(path: string, markdown: Promise<string>) {
          const output = join(nitro.options.output.publicDir, path.slice(1));
          const [source] = await Promise.all([
            markdown,
            mkdir(dirname(output), { recursive: true }),
          ]);
          await writeFile(output, source);
        }

        await Promise.all([
          ...[...formatted].map(([path, file]) => {
            let markdown = rendered.get(file);
            if (!markdown) {
              markdown = readSource(file).then((source) => renderMarkdown(file, source));
              rendered.set(file, markdown);
            }
            return writeAsset(path, markdown);
          }),
          ...[...raw].map(([path, file]) =>
            writeAsset(path, readSource(file).then(normalizeDocsMarkdown)),
          ),
        ]);
      });
    }

    // Add content routes to prerender list
    nuxt.hook('nitro:config', (nitroConfig) => {
      if (!options.enabled) return;
      const markdownFiles = findMarkdownFiles(contentDir);
      const i18n = nuxt.options.i18n;
      const strategy = i18n?.strategy;
      const primaryLocale = i18n?.defaultLocale || defaultLocale;
      const localeCodes = blogLocaleCodes(i18n?.locales ?? locales);
      const otherLocales = localeCodes.filter((code) => code !== primaryLocale);
      const localizedPrefixes = strategy === 'no_prefix' ? [] : otherLocales;
      const blogPrefixes =
        strategy === 'prefix' || strategy === 'prefix_and_default'
          ? localeCodes
          : localizedPrefixes;
      const basePath =
        typeof nuxt.options.runtimeConfig.public.blogBasePath === 'string'
          ? nuxt.options.runtimeConfig.public.blogBasePath
          : BLOG_CONTENT_PATH;
      const routes = new Set<string>([
        '/rss.xml',
        ...blogPrefixes.map((locale) => `/${locale}${basePath}`),
      ]);
      if (strategy !== 'prefix') {
        routes.add(basePath);
        routes.add('/docs/saved');
      }
      for (const code of blogPrefixes) routes.add(`/${code}/docs/saved`);

      for (const file of markdownFiles) {
        const urlPath = contentFileToUrlPath(file, contentDir);

        // Skip empty paths
        if (!urlPath || urlPath === '/') continue;

        const blog = parseBlogContentPath(urlPath, localeCodes, strategy === 'no_prefix');
        if (blog) {
          const locale = blog.locale === primaryLocale ? undefined : blog.locale;
          if (strategy === 'no_prefix') {
            routes.add(blogPublicPath(basePath, blog.suffix, locale));
          } else if (locale) {
            routes.add(`/${locale}${basePath}${blog.suffix}`);
          } else {
            if (strategy !== 'prefix') routes.add(basePath + blog.suffix);
            for (const code of blogPrefixes) routes.add(`/${code}${basePath}${blog.suffix}`);
          }
          continue;
        }

        routes.add(urlPath);
        if (isContentPathWithin(urlPath, '/docs')) {
          for (const locale of localizedPrefixes) {
            routes.add(`/${locale}${urlPath}`);
          }
        }
      }

      // Merge with existing prerender routes
      nitroConfig.prerender ??= {};
      nitroConfig.prerender.routes = [
        ...new Set([...(nitroConfig.prerender.routes ?? []), ...routes]),
      ];

      console.log(`[content-prerender] Registered ${routes.size} content routes for prerendering`);
      for (const route of routes) {
        console.log(`[content-prerender]   ${route}`);
      }
    });
  },
});
