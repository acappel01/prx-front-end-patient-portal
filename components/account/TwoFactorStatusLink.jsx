import LinkRow from '@/components/ui/LinkRow';
import { adminFetch } from '@/lib/adminApi';

/**
 * Account's two-step verification row: on or off, and the way to change it.
 * Hidden when the install does not offer it.
 */
export default async function TwoFactorStatusLink() {
  const result = await adminFetch('/patient/two-factor');
  const status = result?.ok ? result.data : null;

  if (!status || (!status.enabled && !status.offered)) return null;

  return (
    <LinkRow
      href="/record/security"
      icon="shield"
      label="Two-step verification"
      detail={status.enabled ? 'On: a code is asked for after your password' : 'Off: add a code from your phone for extra protection'}
    />
  );
}
