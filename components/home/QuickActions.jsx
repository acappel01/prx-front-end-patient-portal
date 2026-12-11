import Icon from '@/components/ui/Icon';

/**
 * Home's shortcuts: `quick_actions` from `/patient/home`, already filtered to
 * the modules this site has on and in the admin's order. One tap each.
 */
export default function QuickActions({ actions }) {
  if (!actions?.length) return null;

  return (
    <nav className="prx-quick" aria-label="Shortcuts">
      <ul className="prx-quick__list">
        {actions.map((action) => (
          <li key={action.key}>
            <a className="prx-quick__item" href={action.href}>
              <span className="prx-quick__icon" aria-hidden="true">
                <Icon name={action.icon} />
              </span>
              <span>{action.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
