import type { DBTwoFactor } from '../../../layers/auth-2fa/types/twoFactor';

export type TwoFactorState = Pick<
  DBTwoFactor,
  'secret' | 'enabled' | 'backupCodes' | 'updatedAt'
> | null;
