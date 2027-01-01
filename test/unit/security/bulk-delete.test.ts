import { createClient, type InArgs, type InStatement } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userTwoFactor } from '../../../layers/auth-2fa/server/db/schema.sqlite';
import userTwoFactorService from '../../../layers/auth-2fa/server/utils/database/userTwoFactor';
import { userLockScreen, users } from '../../../layers/auth/server/db/schema.sqlite';
import userService from '../../../layers/auth/server/utils/database/user';
import userLockScreenService from '../../../layers/auth/server/utils/database/userLockScreen';
import { featureFlags } from '../../../layers/feature-flags/server/db/schema.sqlite';
import { KV_FLAGS_KEY } from '../../../layers/feature-flags/shared/constants/flags';

const sizes = [0, 1, 99, 100, 101, 200, 201, 251];
const d1BindLimit = 100;

function createDatabase() {
  const client = createClient({ url: ':memory:' });
  const statements: { sql: string; bindCount: number }[] = [];
  function record(statement: InStatement | [string, InArgs?], args?: InArgs) {
    const [sql, bindings]: [string, InArgs?] =
      typeof statement === 'string'
        ? [statement, args]
        : Array.isArray(statement)
          ? statement
          : [statement.sql, statement.args];
    statements.push({ sql, bindCount: Object.keys(bindings ?? {}).length });
  }

  const execute = client.execute.bind(client);
  client.execute = (statement: InStatement, args?: InArgs) => {
    record(statement, args);
    return typeof statement === 'string' ? execute(statement, args) : execute(statement);
  };

  const batch = client.batch.bind(client);
  client.batch = (batchStatements, mode) => {
    for (const statement of batchStatements) record(statement);
    return batch(batchStatements, mode);
  };

  return { client, db: drizzle(client), statements };
}

function expectBindBudget(
  size: number,
  statements: ReturnType<typeof createDatabase>['statements'],
) {
  if (size === 0) {
    expect(statements).toEqual([]);
    return;
  }

  for (const { bindCount } of statements) expect(bindCount).toBeLessThanOrEqual(d1BindLimit);
  const deletes = statements.filter(({ sql }) => /^\s*delete\s+from\b/i.test(sql));
  expect(deletes.map(({ bindCount }) => bindCount)).toEqual([1]);
}

describe('bulk deletions on D1', () => {
  let database: ReturnType<typeof createDatabase>;

  beforeEach(() => {
    database = createDatabase();
    vi.stubGlobal('tables', { users, userLockScreen, userTwoFactor, featureFlags });
    vi.stubGlobal('useDB', () => database.db);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    database.client.close();
  });

  describe.each([
    { name: 'users', table: users, id: users.id, service: userService },
    {
      name: 'user_lock_screen',
      table: userLockScreen,
      id: userLockScreen.userId,
      service: userLockScreenService,
    },
    {
      name: 'user_two_factor',
      table: userTwoFactor,
      id: userTwoFactor.userId,
      service: userTwoFactorService,
    },
  ])('$name', ({ name, table, id, service }) => {
    it.each(sizes)(
      'deletes only the requested rows for %i IDs within the bind budget',
      async (size) => {
        const { client, db, statements } = database;
        await client.execute(`CREATE TABLE ${name} (${id.name} INTEGER PRIMARY KEY)`);
        const lastId = size * 2 + 1;
        await client.execute(`
        WITH RECURSIVE ids(id) AS (SELECT 1 UNION ALL SELECT id + 1 FROM ids WHERE id < ${lastId})
        INSERT INTO ${name} SELECT id FROM ids
      `);
        const ids = Array.from({ length: size }, (_, index) => index * 2 + 2);
        const survivors = Array.from({ length: size + 1 }, (_, index) => ({ id: index * 2 + 1 }));
        const requested = size === 251 ? [...ids, 2, lastId + 1] : ids;

        statements.length = 0;
        const deleted = await service.bulkDelete(requested);
        expectBindBudget(size, statements);
        if (service === userService) {
          expect(Array.isArray(deleted) ? deleted.toSorted((a, b) => a - b) : deleted).toEqual(ids);
        }
        expect(await db.select({ id }).from(table).orderBy(id)).toEqual(survivors);
      },
    );
  });

  describe('feature_flags', () => {
    it.each(sizes)(
      'deletes only the requested rows for %i keys within the bind budget',
      async (size) => {
        const { client, db, statements } = database;
        const kv = new Map<string, string>();
        vi.stubGlobal('useKV', () => kv);
        vi.stubGlobal('useStorage', () => ({ getKeys: () => [] }));
        vi.stubGlobal('defineCachedFunction', (fn: unknown) => fn);
        const { default: featureFlagService } =
          await import('../../../layers/feature-flags/server/utils/database/featureFlag');
        await client.execute(`
        CREATE TABLE feature_flags (
          key TEXT PRIMARY KEY, description TEXT NOT NULL DEFAULT '', enabled INTEGER NOT NULL DEFAULT 0,
          rules TEXT, rollout_pct INTEGER NOT NULL DEFAULT 100, owner TEXT NOT NULL DEFAULT '',
          expires_at INTEGER, created_at INTEGER, updated_at INTEGER
        )
      `);
        const edgeKeys = ['', '1', '0'];
        const keys = Array.from(
          { length: size },
          (_, index) => edgeKeys[index] ?? `flag-'"\\${index}`,
        );
        const survivors = ['01', '00', 'flag-keep', `flag-'"\\3-keep`];
        await db.insert(featureFlags).values([...keys, ...survivors].map((key) => ({ key })));
        statements.length = 0;
        const requested = size === 251 ? [...keys, '', `flag-'"\\3`, 'flag-missing'] : keys;

        await featureFlagService.bulkDelete(requested);
        expectBindBudget(size, statements);
        expect(
          await db.select({ key: featureFlags.key }).from(featureFlags).orderBy(featureFlags.key),
        ).toEqual(survivors.toSorted().map((key) => ({ key })));
        const cached = kv.get(KV_FLAGS_KEY);
        if (size === 0) {
          expect(cached).toBeUndefined();
        } else {
          expect(JSON.parse(cached ?? 'null')).toEqual(
            Object.fromEntries(
              survivors.map((key) => [key, { enabled: false, rules: null, rolloutPct: 100 }]),
            ),
          );
        }
      },
    );
  });
});
