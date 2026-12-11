import ProfileDetails from '@/components/account/ProfileDetails';
import SecurityHistory from '@/components/account/SecurityHistory';
import TwoFactorStatusLink from '@/components/account/TwoFactorStatusLink';
import BackLink from '@/components/ui/BackLink';
import LinkRow, { LinkGroup } from '@/components/ui/LinkRow';
import SignOutButton from '@/components/ui/SignOutButton';
import { deploymentConfig } from '@/lib/adminApi';
import { brandName, brandSiteUrl } from '@/lib/theme';

export const dynamic = 'force-dynamic';

/**
 * Account — everything about the login rather than the care: details,
 * security, the messages we send, a copy of the record, help, and sign out.
 *
 * One tap from every screen (the brand bar's account button) and from Record.
 * Sign-in activity sits directly above Sign out, because the one thing that
 * list asks of a patient who does not recognise an entry is to press it.
 *
 * Help comes from Settings > Contact and the website from Settings > Brand, so
 * each brand's portal points at its own support line and site.
 */
export default async function AccountPage() {
  const config = await deploymentConfig();
  const site = brandSiteUrl(config);
  const email = config?.contact?.support_email;
  const phone = config?.contact?.phone;

  return (
    <>
      <BackLink />
      <h1>Account</h1>

      <ProfileDetails />

      <LinkGroup title="Security and privacy" id="account-security">
        <TwoFactorStatusLink />
        <LinkRow href="/record/notifications" icon="bell" label="Messages we send you" detail="Email and text updates" />
        <LinkRow href="/record/export" icon="download" label="Get a copy of your record" detail="A file you can keep or share" />
      </LinkGroup>

      {email || phone || site ? (
        <section className="prx-help" aria-labelledby="account-help">
          <h2 id="account-help">Need help?</h2>
          {phone ? (
            <p>
              Call <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a>
            </p>
          ) : null}
          {email ? (
            <p>
              Email <a href={`mailto:${email}`}>{email}</a>
            </p>
          ) : null}
          {site ? (
            <p>
              <a href={site}>Go to the {brandName(config)} website</a>
            </p>
          ) : null}
        </section>
      ) : null}

      <SecurityHistory />
      <SignOutButton />
    </>
  );
}
