import { copyFile, cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'jsonc-parser';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { readKitModules } from '../../src/kit/modules';
import { DEFAULT_TEMPLATE, openKit, resolveCommit, type KitSnapshot } from '../../src/kit/source';
import { render, type Tree } from '../../src/render/render';
import { createFixtureKit } from '../support/fixtureKit';

const identity = { name: 'my-app', description: 'My project' };
const packageSchema = z.object({
  name: z.string(),
  version: z.string(),
  description: z.string(),
  dependencies: z.record(z.string(), z.string()).default({}),
  devDependencies: z.record(z.string(), z.string()).default({}),
  scripts: z.record(z.string(), z.string()).default({}),
});

function text(tree: Tree, path: string): string {
  const file = tree.get(path);
  if (!file) throw new Error(`Missing rendered file: ${path}`);
  return file.content.toString('utf8');
}

function packageJson(tree: Tree) {
  const value: unknown = JSON.parse(text(tree, 'package.json'));
  return packageSchema.parse(value);
}

function envKeys(tree: Tree): string[] {
  return [...text(tree, '.env.example').matchAll(/^([A-Z_][A-Z_0-9]*)=/gm)].flatMap(
    (match) => match[1] ?? [],
  );
}

function bindings(tree: Tree): string[] {
  return [...text(tree, 'wrangler.jsonc').matchAll(/"binding"\s*:\s*"([^"]+)"/g)].flatMap(
    (match) => match[1] ?? [],
  );
}

function markerLeaks(tree: Tree): string[] {
  return [...tree].filter(([, file]) => file.content.includes('nsk')).map(([path]) => path);
}

describe('render fixture v1', () => {
  let fixture: Awaited<ReturnType<typeof createFixtureKit>>;
  let kit: KitSnapshot;

  beforeAll(async () => {
    fixture = await createFixtureKit();
    kit = await openKit(
      { kind: 'local', path: fixture.root, allowDirty: false },
      fixture.v1,
      DEFAULT_TEMPLATE,
    );
    await writeFile(join(kit.dir, '.DS_Store'), 'junk');
    await mkdir(join(kit.dir, 'app/.hidden'), { recursive: true });
    await writeFile(join(kit.dir, 'app/.hidden/.DS_Store'), 'junk');
    await writeFile(join(kit.dir, '.editorconfig'), 'root = true\n');
  });

  afterAll(async () => {
    await kit?.cleanup();
    if (fixture) await rm(fixture.root, { recursive: true, force: true });
  });

  it('renders only base files, composes root configuration and detects binary content', async () => {
    const tree = await render(kit, [], identity);
    expect([...tree.keys()].some((path) => path.startsWith('layers/'))).toBe(false);
    expect(tree.has('content/hello.md')).toBe(false);
    expect(tree.has('docs/x.md')).toBe(false);
    expect([...tree.keys()].some((path) => path.startsWith('packages/'))).toBe(false);
    expect([...tree.keys()].some((path) => path.endsWith('.DS_Store'))).toBe(false);
    expect(text(tree, '.editorconfig')).toBe('root = true\n');
    const pkg = packageJson(tree);
    expect(Object.keys(pkg.dependencies)).toEqual(['base-dep']);
    expect(Object.keys(pkg.scripts)).toEqual(['dev']);
    expect(pkg).toMatchObject({ name: 'my-app', description: 'My project', version: '0.1.0' });
    expect(text(tree, '.env.example')).toBe('SITE_URL=\n');
    const worker: unknown = parse(text(tree, 'wrangler.jsonc'));
    expect(worker).toMatchObject({ name: 'my-app', d1_databases: [], kv_namespaces: [] });
    expect(worker).not.toHaveProperty('routes');
    expect(text(tree, 'README.md')).toContain('# my-app');
    expect(text(tree, 'README.md')).toContain('My project');
    expect(text(tree, 'README.md')).toContain('- None (base only)');
    expect(tree.get('public/logo.png')).toEqual({
      content: Buffer.from('89504e47000d0a', 'hex'),
      binary: true,
    });
    expect(tree.get('app/pages/index.vue')?.binary).toBe(false);
    expect(markerLeaks(tree)).toEqual([]);
  });

  it('keeps selected layers, root files, dependencies, env and bindings', async () => {
    const tree = await render(kit, ['alpha', 'beta', 'docs'], identity);
    expect(text(tree, 'layers/alpha/app/pages/alpha.vue')).toContain('Alpha v1');
    expect(text(tree, 'content/hello.md')).toBe('# Hello\n');
    expect(tree.has('layers/beta/module.json')).toBe(true);
    expect(Object.keys(packageJson(tree).dependencies)).toEqual([
      'base-dep',
      'alpha-dep',
      'beta-dep',
    ]);
    expect(envKeys(tree)).toEqual(['SITE_URL', 'ALPHA_KEY']);
    expect(bindings(tree)).toEqual(['DB', 'KV']);
    expect(text(tree, 'README.md')).toContain(
      '- **Alpha** — Alpha features\n- **Beta** — Beta features\n- **Docs** — Documentation content',
    );
    expect(markerLeaks(tree)).toEqual([]);
  });

  it('drops only unselected modules and hides internal modules from the README', async () => {
    const internalKit = {
      ...kit,
      modules: kit.modules.map((module) => ({ ...module, internal: module.id === 'alpha' })),
    };
    const tree = await render(internalKit, ['alpha'], identity);
    expect(tree.has('layers/alpha/module.json')).toBe(true);
    expect(tree.has('layers/beta/module.json')).toBe(false);
    expect(tree.has('layers/docs/module.json')).toBe(false);
    expect(tree.has('content/hello.md')).toBe(false);
    expect(Object.keys(packageJson(tree).dependencies)).toEqual(['base-dep', 'alpha-dep']);
    expect(bindings(tree)).toEqual(['DB']);
    expect(text(tree, 'README.md')).toContain('- None (base only)');
    expect(text(tree, 'README.md')).not.toContain('**Alpha**');
  });

  const selections = [[], ['alpha'], ['beta'], ['alpha', 'beta']].flatMap((claimers) => [
    { selected: claimers, expected: claimers.length > 0 },
    { selected: [...claimers, 'docs'], expected: claimers.length > 0 },
  ]);
  it.each(selections)(
    'keeps shared claims only when a claimer is selected: %j',
    async ({ selected, expected }) => {
      const sharedKit = {
        ...kit,
        modules: kit.modules.map((module) =>
          module.id === 'alpha' || module.id === 'beta'
            ? {
                ...module,
                dependencies: [...module.dependencies, 'alpha-dep'],
                devDependencies: ['shared-tool'],
                scripts: ['alpha:run'],
                env: ['ALPHA_KEY'],
                bindings: [...module.bindings, 'DB'],
              }
            : module,
        ),
      };
      const original = await readFile(join(kit.dir, 'package.json'), 'utf8');
      const raw: unknown = JSON.parse(original);
      const pkg = packageSchema.omit({ version: true }).parse(raw);
      await writeFile(
        join(kit.dir, 'package.json'),
        JSON.stringify({ ...pkg, devDependencies: { 'shared-tool': '1.0.0' } }),
      );
      try {
        const tree = await render(sharedKit, selected, identity);
        expect('alpha-dep' in packageJson(tree).dependencies).toBe(expected);
        expect('shared-tool' in packageJson(tree).devDependencies).toBe(expected);
        expect('alpha:run' in packageJson(tree).scripts).toBe(expected);
        expect(envKeys(tree).includes('ALPHA_KEY')).toBe(expected);
        expect(bindings(tree).includes('DB')).toBe(expected);
      } finally {
        await writeFile(join(kit.dir, 'package.json'), original);
      }
    },
  );

  it('produces byte-identical trees with sorted POSIX paths, independent of selection order', async () => {
    const first = await render(kit, ['alpha', 'beta', 'docs'], identity);
    const second = await render(kit, ['docs', 'beta', 'alpha'], identity);
    expect([...first]).toEqual([...second]);
    expect([...first.keys()]).toEqual([...first.keys()].sort());
    expect([...first.keys()].some((path) => path.includes('\\'))).toBe(false);
  });

  it('substitutes template values literally without interpreting replacement tokens or nested placeholders', async () => {
    const tree = await render(kit, [], { name: 'my-app', description: '$& {{modules}} {{name}}' });
    expect(text(tree, 'README.md')).toBe(
      '# my-app\n\n$& {{modules}} {{name}}\n\nModules: - None (base only)\n',
    );
  });
});

describe('render real kit', () => {
  it('pins NuxtHub for database scaffolds installed without the kit lockfile', async () => {
    const root = fileURLToPath(new URL('../../../../', import.meta.url));
    const source = { kind: 'local', path: root, allowDirty: true } satisfies Parameters<
      typeof openKit
    >[0];
    const kit = await openKit(source, await resolveCommit(source), DEFAULT_TEMPLATE);
    try {
      await copyFile(join(root, 'package.json'), join(kit.dir, 'package.json'));
      const tree = await render(kit, ['database'], identity);
      expect(tree.has('pnpm-lock.yaml')).toBe(false);
      expect(packageJson(tree).dependencies['@nuxthub/core']).toBe('0.10.16');
    } finally {
      await kit.cleanup();
    }
  });

  it('keeps better-sqlite3 and its pnpm build permission for content without database', async () => {
    const root = fileURLToPath(new URL('../../../../', import.meta.url));
    const source = { kind: 'local', path: root, allowDirty: true } satisfies Parameters<
      typeof openKit
    >[0];
    const kit = await openKit(source, await resolveCommit(source), DEFAULT_TEMPLATE);
    try {
      const modules = await readKitModules(root);
      const tree = await render({ ...kit, modules }, ['content'], identity);
      expect(packageJson(tree).dependencies).toHaveProperty('better-sqlite3');
      expect(tree.has('layers/database/module.json')).toBe(false);
      expect(text(tree, 'pnpm-workspace.yaml')).toMatch(/^ {2}better-sqlite3: true$/m);
    } finally {
      await kit.cleanup();
    }
  });

  it('renders base and all modules without excluded files, claims or markers leaking', async () => {
    const root = fileURLToPath(new URL('../../../../', import.meta.url));
    const source = { kind: 'local', path: root, allowDirty: true } satisfies Parameters<
      typeof openKit
    >[0];
    const kit = await openKit(source, await resolveCommit(source), DEFAULT_TEMPLATE);
    try {
      // Exercise the current render inputs even when the local snapshot comes from HEAD.
      for (const path of [
        'package.json',
        'packages/create-nuxt-saas/kit.json',
        'packages/create-nuxt-saas/templates/README.md',
      ]) {
        await mkdir(join(kit.dir, path, '..'), { recursive: true });
        await copyFile(join(root, path), join(kit.dir, path));
      }
      // A local HEAD from before the move still has the old harness in the archive.
      await rm(join(kit.dir, 'tests'), { recursive: true, force: true });
      for (const directory of ['test/browser', 'test/fixtures', 'test/node']) {
        await cp(join(root, directory), join(kit.dir, directory), { recursive: true });
      }
      await mkdir(join(kit.dir, 'test/unit/render-regression'), { recursive: true });
      for (const extension of ['ts', 'mjs', 'js']) {
        for (const suffix of ['test', 'spec']) {
          await writeFile(
            join(kit.dir, `test/unit/render-regression/example.${suffix}.${extension}`),
            'export {};\n',
          );
        }
      }
      const excludedInput: unknown = JSON.parse(
        await readFile(join(root, 'packages/create-nuxt-saas/kit.json'), 'utf8'),
      );
      const config = z.object({ exclude: z.array(z.string()) }).parse(excludedInput);
      const leaks: string[] = [];
      for (const selected of [[], kit.modules.map((module) => module.id)]) {
        const tree = await render(kit, selected, identity);
        const label = selected.length === 0 ? 'base-only' : 'all-modules';
        const pkg = packageJson(tree);
        const env = envKeys(tree);
        const keptBindings = bindings(tree);
        const dropped = kit.modules.filter((module) => !selected.includes(module.id));
        for (const module of dropped) {
          for (const name of [...module.dependencies, ...module.devDependencies]) {
            // A module-owned package must not survive in either dependency section.
            if (name in pkg.dependencies || name in pkg.devDependencies)
              leaks.push(`${label}: ${module.id} dependency ${name}`);
          }
          for (const name of module.scripts)
            if (name in pkg.scripts) leaks.push(`${label}: script ${name}`);
          for (const key of module.env) if (env.includes(key)) leaks.push(`${label}: env ${key}`);
          for (const binding of module.bindings)
            if (keptBindings.includes(binding)) leaks.push(`${label}: binding ${binding}`);
          if ([...tree.keys()].some((path) => path.startsWith(`layers/${module.id}/`)))
            leaks.push(`${label}: layer ${module.id}`);
        }
        for (const path of markerLeaks(tree)) leaks.push(`${label}: nsk in ${path}`);
        expect(text(tree, 'README.md')).toContain(
          'This project was created and is maintained using [Nuxt-Starter-Kit](https://nnsvn.me/products/nuxt-starter-kit).',
        );
        expect(tree.has('app/app.vue')).toBe(true);
        expect(tree.has('layers/auth/module.json')).toBe(selected.length > 0);
        expect(tree.has('content/blogs/sample.md')).toBe(selected.length > 0);
        expect(
          [...tree.keys()].filter((path) =>
            /^(?:packages|docs|test\/(?:browser|fixtures|node))\//.test(path),
          ),
        ).toEqual([]);
        expect(tree.has('vitest.config.ts')).toBe(true);
        expect(tree.has('.nuxtrc')).toBe(true);
        expect(tree.has('test/unit/setup/h3Globals.ts')).toBe(true);
        expect(tree.has('test/unit/mocks/hubDb.ts')).toBe(true);
        expect(
          [...tree.keys()].filter((path) => /^test\/.*\.(?:test|spec)\.[^/]+$/.test(path)),
        ).toEqual([]);
        expect(pkg.scripts.test).toBe('vitest run && pnpm run --if-present test:node');
        for (const script of ['test:browser', 'test:node', 'test:ssr', 'typecheck:test']) {
          expect(pkg.scripts).not.toHaveProperty(script);
        }
        const worker: unknown = parse(text(tree, 'wrangler.jsonc'));
        expect(worker).toMatchObject({ name: 'my-app' });
        expect(worker).not.toHaveProperty('routes');
        console.info(
          JSON.stringify({
            label,
            files: tree.size,
            dependencies: Object.keys(pkg.dependencies),
            devDependencies: Object.keys(pkg.devDependencies),
            env,
            bindings: keptBindings,
            exclude: config.exclude,
          }),
        );
      }
      expect(leaks, leaks.join('\n')).toEqual([]);
    } finally {
      await kit.cleanup();
    }
  });
});
