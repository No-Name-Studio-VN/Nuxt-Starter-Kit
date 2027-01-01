import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { expect, it, vi } from 'vitest';
import { userTwoFactor } from '../../../layers/auth-2fa/server/db/schema.sqlite';
import service from '../../../layers/auth-2fa/server/utils/database/userTwoFactor';
import type { TwoFactorState } from '../../fixtures/types/twoFactorTransitions';

const userId = 1;
const secrets = ['SECRET_A', 'SECRET_B'];
const codes = ['AB12CD34', 'EF56GH78'];
const batches = [[], ...codes.map((code) => [code]), codes, [...codes].reverse()];
const enabledAt = new Date('2026-01-01T00:00:00Z');

async function readState() {
  const row = await service.getById(userId);
  if (!row) return null;
  const { secret, enabled, backupCodes, updatedAt } = row;
  return { secret, enabled, backupCodes, updatedAt };
}

function operations() {
  return [
    ...secrets.map((secret) => ({
      name: `start(${secret})`,
      run: () => service.startSetup(userId, secret),
      next: (state: TwoFactorState) =>
        state?.enabled
          ? undefined
          : { secret, enabled: false, backupCodes: null, updatedAt: state?.updatedAt ?? null },
    })),
    ...secrets.flatMap((secret) =>
      batches.map((batch) => ({
        name: `enable(${secret}, ${JSON.stringify(batch)})`,
        run: () => service.enable(userId, secret, batch, enabledAt),
        next: (state: TwoFactorState) =>
          state?.secret === secret && !state.enabled
            ? { ...state, enabled: true, backupCodes: batch, updatedAt: enabledAt }
            : undefined,
      })),
    ),
    ...codes.map((code) => ({
      name: `consume(${code})`,
      run: () => service.consumeBackupCode(userId, code),
      next: (state: TwoFactorState) =>
        state?.enabled && state.backupCodes?.includes(code)
          ? { ...state, backupCodes: state.backupCodes.filter((entry) => entry !== code) }
          : undefined,
    })),
    ...secrets.flatMap((secret) =>
      [null, ...batches].flatMap((previous) =>
        batches.map((batch) => ({
          name: `replace(${secret}, ${JSON.stringify(previous)}, ${JSON.stringify(batch)})`,
          run: () => service.replaceBackupCodes(userId, secret, previous, batch),
          next: (state: TwoFactorState) =>
            state?.enabled &&
            state.secret === secret &&
            JSON.stringify(state.backupCodes) === JSON.stringify(previous)
              ? { ...state, backupCodes: batch }
              : undefined,
        })),
      ),
    ),
    {
      name: 'disable()',
      run: async () =>
        Boolean(
          await service.update({
            userId,
            secret: null,
            enabled: false,
            backupCodes: null,
          }),
        ),
      next: (state: TwoFactorState) =>
        state ? { ...state, secret: null, enabled: false, backupCodes: null } : undefined,
    },
  ];
}

it('matches every reachable 2FA persistence transition over two secrets and two codes', async () => {
  const client = createClient({ url: ':memory:' });
  const cases = operations();
  const queue: { state: TwoFactorState; history: typeof cases }[] = [{ state: null, history: [] }];
  const seen = new Set(['null']);
  let transitions = 0;

  try {
    await client.execute(`
      CREATE TABLE user_two_factor (
        user_id INTEGER PRIMARY KEY, secret TEXT, enabled INTEGER NOT NULL DEFAULT 0,
        backup_codes TEXT, created_at INTEGER, updated_at INTEGER
      )
    `);
    const db = drizzle(client);
    vi.stubGlobal('tables', { userTwoFactor });
    vi.stubGlobal('useDB', () => db);

    // Replay the shortest witness from absence for every edge, including rejected edges.
    for (const { state, history } of queue) {
      for (const operation of cases) {
        const trace = [...history, operation].map(({ name }) => name).join(' → ');
        await service.delete(userId);
        for (const step of history) expect(await step.run(), trace).toBe(true);
        expect(await readState(), trace).toEqual(state);

        const next = operation.next(state);
        const expected = next ?? state;
        expect(await operation.run(), trace).toBe(next !== undefined);
        expect(await readState(), trace).toEqual(expected);
        transitions++;

        const key = JSON.stringify(expected);
        if (!seen.has(key)) {
          seen.add(key);
          queue.push({ state: expected, history: [...history, operation] });
        }
      }
    }
    expect(seen.size).toBe(17);
    expect(transitions).toBe(1275);
  } finally {
    vi.unstubAllGlobals();
    client.close();
  }
});
