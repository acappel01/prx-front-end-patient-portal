import { LinkGroup } from '@/components/ui/LinkRow';
import Icon from '@/components/ui/Icon';
import LocalTime from '@/components/ui/LocalTime';

/**
 * Home's "Coming up": `coming_up` from `/patient/home`, the dated things ahead
 * that ask nothing yet (a booked visit, the next refill, a renewal), soonest
 * first. The admin picks and orders them; anything that needs the patient is a
 * task above instead. A visit shows its time; a refill or renewal its day.
 */
export default function ComingUp({ items }) {
  if (!items?.length) return null;

  return (
    <LinkGroup title="Coming up" id="home-coming-up">
      {items.map((item) => (
        <li className="prx-linkrow" key={`${item.kind}-${item.at}`}>
          <a className="prx-linkrow__link" href={item.href}>
            <span className="prx-linkrow__icon" aria-hidden="true">
              <Icon name={item.icon} size={20} />
            </span>
            <span className="prx-linkrow__text">
              <span className="prx-linkrow__label">{item.title}</span>
              {item.detail ? <span className="prx-linkrow__detail">{item.detail}</span> : null}
            </span>
            <span className="prx-coming__when">
              <LocalTime value={item.at} format={item.kind === 'visit' ? 'when' : 'day'} />
            </span>
          </a>
        </li>
      ))}
    </LinkGroup>
  );
}
