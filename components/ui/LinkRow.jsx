import Icon from '@/components/ui/Icon';

/**
 * One tappable row in a list of places to go: an icon, what it is, one line on
 * what is there now, and a chevron. The WHOLE row is the link, so the tap
 * target is the row rather than a word inside it.
 *
 * Used wherever the portal lists destinations (the Record hub, Account, the
 * conversations on Talk, Lab results on Health), so "a place you can open"
 * looks the same on every screen. Underlined words in a column read as body
 * text, and patients do not press them.
 *
 * `detail` is what is there NOW ("Shipped · ORD-10042"), never a description
 * of the feature: a row that says what it holds is worth opening.
 */
/**
 * @param {object} props
 * @param {string} props.href
 * @param {string} props.label
 * @param {string} [props.icon] a name from components/ui/Icon.jsx
 * @param {import('react').ReactNode} [props.detail] one line under the label
 * @param {import('react').ReactNode} [props.meta] right-aligned, before the chevron
 * @param {number} [props.badge] a count that needs the patient (unread, waiting)
 * @param {boolean} [props.external] leaves the portal: opens in a new tab
 */
export default function LinkRow({ href, label, icon, detail, meta, badge, external = false }) {
  return (
    <li className="prx-linkrow">
      <a
        className="prx-linkrow__link"
        href={href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {icon ? (
          <span className="prx-linkrow__icon">
            <Icon name={icon} size={20} />
          </span>
        ) : null}
        <span className="prx-linkrow__text">
          <span className="prx-linkrow__label">{label}</span>
          {detail ? <span className="prx-linkrow__detail">{detail}</span> : null}
        </span>
        {badge > 0 ? (
          <span className="prx-badge">
            {badge}
            <span className="prx-visually-hidden"> new</span>
          </span>
        ) : null}
        {meta ? <span className="prx-linkrow__meta">{meta}</span> : null}
        <span className="prx-linkrow__chevron">
          <Icon name={external ? 'external' : 'chevron'} size={18} />
        </span>
        {external ? <span className="prx-visually-hidden"> (opens in a new tab)</span> : null}
      </a>
    </li>
  );
}

/** A titled group of rows on one card. */
export function LinkGroup({ title, id, children }) {
  return (
    <section className="prx-linkgroup" aria-labelledby={title ? id : undefined}>
      {title ? (
        <h2 className="prx-linkgroup__title" id={id}>
          {title}
        </h2>
      ) : null}
      <ul className="prx-linkgroup__list">{children}</ul>
    </section>
  );
}
