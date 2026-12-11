import Link from 'next/link';

import Icon from '@/components/ui/Icon';
import { brandLogo, brandName, brandSiteUrl } from '@/lib/theme';

/**
 * The brand across the top of every signed-in screen: the admin's logo (or the
 * brand name without one), linking home. The same logo and width as the
 * signed-out pages and the website header (Settings > Brand, Settings > Theme >
 * Logo size), so a patient can tell whose portal this is on every screen.
 *
 * On the right, the account: one tap to profile, security and sign out from
 * anywhere, rather than the foot of a long Record screen. On a wide screen the
 * brand's website sits beside it (Settings > Brand > Website); on a phone the
 * Account screen carries that link, because the bar has room for one control.
 *
 * Not a heading: each screen has its own h1.
 */
export default function BrandBar({ config }) {
  const logo = brandLogo(config);
  const name = brandName(config);
  const site = brandSiteUrl(config);

  return (
    <header className="prx-brandbar">
      <Link href="/" className="prx-brandbar__home" aria-label={`${name}, home`}>
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin-hosted, any format, no optimiser (next.config.mjs)
          <img src={logo.url} alt="" className="prx-brandbar__logo" />
        ) : (
          <span className="prx-brandbar__name">{name}</span>
        )}
      </Link>

      <nav className="prx-brandbar__tools" aria-label="Account">
        {site ? (
          <a className="prx-brandbar__tool prx-brandbar__site" href={site}>
            {name} website
          </a>
        ) : null}
        <a className="prx-brandbar__tool" href="/record/account" aria-label="Your account">
          <span className="prx-avatar">
            <Icon name="user" size={18} />
          </span>
        </a>
      </nav>
    </header>
  );
}
