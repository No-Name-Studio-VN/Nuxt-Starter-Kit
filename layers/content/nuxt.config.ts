import { createResolver } from '@nuxt/kit';
import { DOCS_CONFIG } from './docs.config';
import { BLOG_CONTENT_PATH } from './app/utils/blogPaths';

const { resolve } = createResolver(import.meta.url);

export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    'nuxt-content-git',
    resolve('./app/modules/navigation-redirects'),
    resolve('./app/modules/blog-routes'),
    resolve('./app/modules/content-prerender'),
  ],
  runtimeConfig: {
    public: { docs: DOCS_CONFIG, blogBasePath: BLOG_CONTENT_PATH, blogStrategy: '' },
  },
  i18n: {
    locales: [
      { code: 'en', file: 'en.json' },
      { code: 'vi', file: 'vi.json' },
    ],
  },
  workerRoutes: { internalPrefixes: ['/__nuxt_content/'] },
  content: {
    renderer: {
      // Public MDC names only. Keep native HTML tags and internal helpers out of this map.
      alias: {
        accordion: 'CtAccordion',
        'accordion-item': 'CtAccordionItem',
        alert: 'CtAlert',
        badge: 'CtBadge',
        'button-link': 'CtButtonLink',
        callout: 'CtCallout',
        card: 'CtCard',
        'card-group': 'CtCardGroup',
        'code-group': 'CtCodeGroup',
        'code-tree': 'CtCodeTree',
        collapsible: 'CtCollapsible',
        'color-mode-image': 'CtColorModeImage',
        field: 'CtField',
        'field-group': 'CtFieldGroup',
        'file-tree': 'CtFileTree',
        hero: 'CtHero',
        'hero-alt': 'CtHeroAlt',
        icon: 'CtIcon',
        'keyboard-key': 'CtKbd',
        playground: 'CtPlayground',
        'pm-install': 'CtPmInstall',
        'pm-run': 'CtPmRun',
        'pm-x': 'CtPmX',
        'read-more': 'CtReadMore',
        shortcut: 'CtShortcut',
        stack: 'CtStack',
        steps: 'CtSteps',
        tabs: 'CtTabs',
        'team-card': 'CtTeamCard',
        'team-card-group': 'CtTeamCardGroup',
      },
    },
    build: {
      markdown: {
        highlight: {
          theme: {
            default: 'github-light',
            dark: 'github-dark',
          },
          preload: [
            'json',
            'js',
            'ts',
            'html',
            'css',
            'vue',
            'diff',
            'shell',
            'markdown',
            'mdc',
            'yaml',
            'bash',
            'ini',
            'dotenv',
          ],
        },
      },
    },
  },

  mdc: {
    highlight: {
      theme: {
        default: 'github-light',
        dark: 'github-dark',
      },
      langs: [
        'json',
        'js',
        'ts',
        'html',
        'css',
        'vue',
        'diff',
        'shell',
        'markdown',
        'mdc',
        'yaml',
        'bash',
        'ini',
        'dotenv',
      ],
    },
  },

  hooks: {
    'content:file:afterParse': function (ctx) {
      // Add computed fields after parsing
      const wordCount = ctx.file.body?.split(/\s+/).length || 0;
      ctx.content.readingTime = Math.ceil(wordCount / 180);
    },
  },
});
