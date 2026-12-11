'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import Icon from '@/components/ui/Icon';
import { portalCall } from '@/lib/portalClient';

/**
 * The five destinations. Client-side because it needs the active path and the
 * unread count; no clinical data passes through it.
 *
 * `destinations` comes from the deployment configuration, not from this file:
 * a group not using labs should not ship an empty Health tab, and which tabs
 * exist is a setting rather than a fork.
 *
 * The centre item is raised and is the consult path. It is one tap from every
 * screen because in the portal this replaces it was a submenu item behind a
 * hamburger — the highest-value action in the product, two taps and a scroll
 * away.
 *
 * UNREAD REPLIES. A reply from the care team is the one thing on Talk that
 * needs the patient, and nothing told them it had arrived unless they opened
 * the tab. The count is read once per page, after it has painted, through the
 * same conversations endpoint Talk lists from, so it never delays a screen and
 * a failure costs only the badge. A 401 here is ignored: the screen itself
 * deals with an expired session.
 */
export default function TabBar({ destinations }) {
  const pathname = usePathname();
  const unread = useUnreadCount(destinations.some((destination) => destination.key === 'talk'), pathname);

  return (
    <nav className="prx-tabbar" aria-label="Primary">
      {destinations.map((destination) => {
        const active =
          destination.href === '/'
            ? pathname === '/'
            : pathname.startsWith(destination.href);
        const badge = destination.key === 'talk' && unread > 0 ? unread : 0;

        return (
          <Link
            key={destination.href}
            href={destination.href}
            className={`prx-tab${destination.raised ? ' prx-tab--raised' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            <span className="prx-tab__glyph">
              <Icon name={destination.icon} />
              {badge > 0 ? (
                <span className="prx-badge prx-tab__badge" aria-hidden="true">
                  {badge > 9 ? '9+' : badge}
                </span>
              ) : null}
            </span>
            <span>
              {destination.label}
              {badge > 0 ? <span className="prx-visually-hidden">, {badge} unread</span> : null}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

/** Unread replies across the patient's conversations, or 0. */
function useUnreadCount(enabled, pathname) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;

    let live = true;

    portalCall('/patient/conversations', { onUnauthenticated: 'none' }).then((result) => {
      if (!live || !result.ok || !Array.isArray(result.data)) return;

      setCount(result.data.reduce((sum, conversation) => sum + (Number(conversation?.unread_count) || 0), 0));
    });

    return () => {
      live = false;
    };
    // Re-read on navigation, so opening a thread clears the badge on the way back.
  }, [enabled, pathname]);

  return count;
}
