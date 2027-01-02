/** 같은 본인인증으로 만들었던 다른 계정의 가입·심사 기록 */
import { useTranslation } from 'react-i18next';
import { useFormatter } from '@/shared/hooks/useFormatter';
import type { PastAccount } from '../model/approval';
import { ApplicationHistory } from './ApplicationHistory';

export function PastAccountsCard({ accounts }: { accounts: readonly PastAccount[] }) {
  const { t } = useTranslation('member');
  const f = useFormatter();

  return accounts.map((account) => (
    <ApplicationHistory
      key={account.joinedAt}
      title={t(account.withdrawnAt ? 'past.withdrawn' : 'past.active', {
        joined: f.date(account.joinedAt),
        withdrawn: account.withdrawnAt ? f.date(account.withdrawnAt) : '',
      })}
      applications={account.applications}
    />
  ));
}
