import { defineContentConfig, defineCollection, property } from '@nuxt/content';
import {
  defineOgImageSchema,
  defineRobotsSchema,
  defineSchemaOrgSchema,
  defineSitemapSchema,
} from '@nuxtjs/seo/content';
import { z } from 'zod';
import { createResolver } from '@nuxt/kit';

const { resolve } = createResolver(import.meta.url);

export default defineContentConfig({
  collections: {
    content: defineCollection({
      type: 'page',
      source: {
        cwd: resolve('../../content'),
        include: '**/*.md',
        // Exclude all dot files except .navigation.yml (required for navigation)
        exclude: ['**/node_modules/**', '**/.nuxt/**', '**/.output/**'],
      },
      schema: z.looseObject({
        // Basic metadata
        title: z.string(),
        description: z.string().optional(),
        installCommand: z
          .discriminatedUnion('kind', [
            z.object({ kind: z.literal('create'), name: z.string().min(1) }),
            z.object({
              kind: z.literal('install'),
              name: z.string().min(1),
              saveDev: z.boolean().optional(),
            }),
          ])
          .optional(),

        // Date information
        publishedAt: z.string().optional(),

        // Reading time
        readingTime: z.number().optional(),

        // Article cover and key facts
        image: z
          .object({
            src: z.string(),
            alt: z.string().optional(),
            caption: z.string().optional(),
          })
          .optional(),
        details: z.array(z.object({ label: z.string(), value: z.string() })).optional(),

        // Categorization
        category: z.string().optional(),
        tags: z.array(z.string()).optional(),

        // SEO
        robots: defineRobotsSchema(),
        sitemap: defineSitemapSchema(),
        ogImage: defineOgImageSchema(),
        schemaOrg: defineSchemaOrgSchema(),
        seo: z
          .object({
            title: z.string().optional(),
            description: z.string().optional(),
            keywords: z.array(z.string()).optional(),
            ogImage: z.string().optional(),
          })
          .optional(),

        navigation: z
          .union([
            z.boolean(),
            z.looseObject({
              title: z.string().optional(),
              description: z.string().optional(),
              icon: z.string().optional(),
              redirect: z.string().optional(),
              target: z.enum(['_blank', '_self', '_parent', '_top']).optional(),
            }),
          ])
          .optional(),

        icon: property(z.string().optional()).editor({ input: 'icon' }),
        navBadges: z
          .array(
            z.object({
              value: z.string(),
              variant: z.string().optional(),
              type: z.string().optional(),
              size: z.string().optional(),
            }),
          )
          .optional(),
        navTruncate: z.boolean().optional(),
        badges: z
          .array(
            z.looseObject({
              value: z.string(),
              to: z.url().optional(),
              target: z.enum(['_blank', '_self', '_parent', '_top']).optional(),
              type: z.string().optional(),
              variant: z.string().optional(),
              icon: z.string().optional(),
            }),
          )
          .optional(),
        authors: z
          .array(
            z.looseObject({
              name: z.string(),
              avatar: z.string().optional(),
              to: z.url().optional(),
              target: z.enum(['_blank', '_self', '_parent', '_top']).optional(),
            }),
          )
          .optional(),
        sidebar: z
          .object({
            style: z.string().optional(),
          })
          .optional(),
        collapse: z.boolean().optional(),
        editLink: z.boolean().optional().default(true),
        prevNext: z.boolean().optional(),
        breadcrumb: z.boolean().optional().default(true),
        fullpage: z.boolean().optional(),
        aside: z.union([z.boolean(), z.looseObject({})]).optional(),
        toc: z.union([z.boolean(), z.looseObject({})]).optional(),
        banner: z.looseObject({}).optional(),
        main: z.looseObject({}).optional(),
        prev: z.string().optional(),
        next: z.string().optional(),
      }),
    }),
    landing: defineCollection({
      type: 'data',
      source: {
        cwd: resolve('../../content'),
        include: '**/landing.yml',
        exclude: ['**/node_modules/**', '**/.nuxt/**', '**/.output/**'],
      },
      schema: z.object({
        hero: z.object({
          title: z.string(),
          subtitle: z.string(),
        }),
      }),
    }),
  },
});
