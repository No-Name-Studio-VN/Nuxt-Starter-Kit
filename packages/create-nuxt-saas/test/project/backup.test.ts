import { chmod, lstat, mkdir, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { git, workTree } from '../../src/git/snapshot';
import { beginBackup, checkUndo, finishBackup, restoreBackup } from '../../src/project/backup';
import { JSON_SCHEMA, type JsonSavedReport } from '../../src/types/json';
import { makeTempDir } from '../support/fixtureKit';

const directories: string[] = [];
const report: JsonSavedReport = {
  schema: JSON_SCHEMA,
  command: 'upgrade',
  createdAt: '2026-12-28T00:00:00.000Z',
  from: 'a'.repeat(40),
  to: 'b'.repeat(40),
  fromVersion: null,
  toVersion: null,
  changes: [],
  conflicts: [],
  followUps: [],
  addedModules: [],
  removedModules: [],
  applied: true,
  unsaved: null,
  backup: null,
  report: null,
  notes: [],
  suggestions: [],
  resolutions: [],
};

async function tempDir() {
  const root = await makeTempDir('restore');
  directories.push(root);
  return root;
}

async function prepareBackup(files: Map<string, Buffer>, created: string[] = []) {
  const root = await tempDir();
  await git(root, ['init', '-q', '--template=']);
  await git(root, [
    '-c',
    'user.name=Test',
    '-c',
    'user.email=test@example.invalid',
    '-c',
    'commit.gpgsign=false',
    'commit',
    '--allow-empty',
    '-qm',
    'Initial commit',
  ]);
  const repo = await workTree(root);
  if (!repo) throw new Error('Expected Git worktree');
  for (const [path, bytes] of files) {
    await mkdir(dirname(join(root, path)), { recursive: true });
    await writeFile(join(root, path), bytes);
    await chmod(join(root, path), 0o751);
  }
  const paths = [...files.keys(), ...created];
  const backup = await beginBackup(repo, report, paths);
  for (const path of paths) {
    await writeFile(join(root, path), 'after\n');
    await chmod(join(root, path), 0o644);
  }
  await finishBackup(repo, backup, report, paths, 'complete');
  const { restore } = await checkUndo(root, backup.ref.split('/').at(-1));
  if (!restore) throw new Error('Expected restorable fixture');
  return { root, restore };
}

async function expectRestored(root: string, files: Map<string, Buffer>) {
  for (const [path, bytes] of files) {
    expect(await readFile(join(root, path))).toEqual(bytes);
    expect((await lstat(join(root, path))).mode & 0o777).toBe(0o751);
  }
}

afterEach(async () => {
  vi.unstubAllEnvs();
  for (const directory of directories.splice(0))
    await rm(directory, { recursive: true, force: true });
});

it.skipIf(process.platform === 'win32')(
  'restores a linked root with empty, binary and multi-chunk blobs',
  async () => {
    const files = new Map([
      ['nested/a-empty', Buffer.alloc(0)],
      ['nested/b-large', Buffer.from(Array.from({ length: 200_000 }, (_, byte) => byte % 256))],
      ['nested/c-binary', Buffer.from([0, 10, 13, 255])],
      ['nested/d-copy', Buffer.from([0, 10, 13, 255])],
    ]);
    const { root, restore } = await prepareBackup(files, ['nested/created']);
    const alias = join(await tempDir(), 'project');
    await symlink(root, alias);
    await expect(restoreBackup(alias, restore)).resolves.toMatchObject({ status: 'restored' });
    await expectRestored(root, files);
    await expect(lstat(join(root, 'nested/created'))).rejects.toMatchObject({ code: 'ENOENT' });
    expect((await lstat(alias)).isSymbolicLink()).toBe(true);
  },
);

it.skipIf(process.platform === 'win32')(
  'rejects a descendant symlink before changing other files',
  async () => {
    const files = new Map([
      ['a-first', Buffer.from('before')],
      ['nested/b-second', Buffer.from('before')],
    ]);
    const { root, restore } = await prepareBackup(files);
    const outside = await tempDir();
    await writeFile(join(outside, 'b-second'), 'outside');
    await rm(join(root, 'nested'), { recursive: true });
    await symlink(outside, join(root, 'nested'));
    await expect(restoreBackup(root, restore)).rejects.toThrow(/symbolic link/);
    expect(await readFile(join(root, 'a-first'), 'utf8')).toBe('after\n');
    expect(await readFile(join(outside, 'b-second'), 'utf8')).toBe('outside');
  },
);

it('keeps the failed file and active backup when a stored blob is missing', async () => {
  const files = new Map([
    ['a-first', Buffer.from('before')],
    ['b-missing', Buffer.from('missing')],
  ]);
  const { root, restore } = await prepareBackup(files);
  const blob = (await git(root, ['rev-parse', `${restore.before}:b-missing`])).trim();
  await rm(join(restore.repo.gitDir, 'objects', blob.slice(0, 2), blob.slice(2)));
  await expect(restoreBackup(root, restore)).rejects.toThrow(/backup blob/);
  expect(await readFile(join(root, 'a-first'), 'utf8')).toBe('before');
  expect(await readFile(join(root, 'b-missing'), 'utf8')).toBe('after\n');
  expect(await readdir(root)).not.toContainEqual(expect.stringMatching(/^\.nuxt-saas-restore-/));
  expect((await git(root, ['rev-parse', restore.record.ref])).trim()).toBe(restore.record.commit);
});

it.skipIf(process.platform === 'win32')(
  'keeps the destination when Git ends before the frame terminator',
  async () => {
    const path = 'file.txt';
    const { root, restore } = await prepareBackup(new Map([[path, Buffer.from('before')]]));
    const bin = await tempDir();
    await writeFile(
      join(bin, 'git'),
      `#!/bin/sh
for arg do
  if [ "$arg" = "--batch" ]; then
    IFS= read -r object || exit 1
    printf '%s blob 6\\nbefore' "$object"
    exit 0
  fi
done
PATH="$RESTORE_TEST_PATH" exec git "$@"
`,
      { mode: 0o755 },
    );
    vi.stubEnv('RESTORE_TEST_PATH', process.env.PATH);
    vi.stubEnv('PATH', `${bin}:${process.env.PATH}`);
    await expect(restoreBackup(root, restore)).rejects.toThrow(/backup blob/);
    expect(await readFile(join(root, path), 'utf8')).toBe('after\n');
    expect((await git(root, ['rev-parse', restore.record.ref])).trim()).toBe(restore.record.commit);
  },
);

it.skipIf(process.env.CLI_RESTORE_BENCH !== '1' || process.platform === 'win32')(
  'benchmark: restores 400 files',
  async () => {
    const files = new Map(
      Array.from({ length: 400 }, (_, i) => [
        `src/dir-${i % 20}/file-${i}.txt`,
        Buffer.from(`before ${i}\n`.repeat(100)),
      ]),
    );
    const samples: number[] = [];
    const trace = join(await tempDir(), 'git-trace.jsonl');
    for (let run = 0; run < Number(process.env.CLI_RESTORE_BENCH_RUNS ?? 5) + 1; run++) {
      const { root, restore } = await prepareBackup(files);
      const originalTrace = process.env.GIT_TRACE2_EVENT;
      // Count Git subprocesses in a separate run, so Trace2 stays outside timed samples.
      if (run === 0) process.env.GIT_TRACE2_EVENT = trace;
      else delete process.env.GIT_TRACE2_EVENT;
      try {
        const started = performance.now();
        await expect(restoreBackup(root, restore)).resolves.toMatchObject({ status: 'restored' });
        if (run > 0) samples.push(Math.round(performance.now() - started));
      } finally {
        if (originalTrace === undefined) delete process.env.GIT_TRACE2_EVENT;
        else process.env.GIT_TRACE2_EVENT = originalTrace;
      }
      await expectRestored(root, files);
    }
    const starts = (await readFile(trace, 'utf8'))
      .split('\n')
      .filter((line) => line.includes('"event":"start"'));
    const catFileRuns = starts.filter((line) => line.includes('"cat-file"')).length;
    process.stdout.write(
      `${JSON.stringify({
        files: files.size,
        samplesMs: samples,
        gitProcesses: starts.length,
        catFileRuns,
      })}\n`,
    );
    if (process.env.CLI_RESTORE_BENCH_ASSERT_BATCH === '1') expect(catFileRuns).toBe(1);
  },
  120_000,
);
