/** "Visa ending 4242 · Expires 09/31": the card a renewal is charged on (the admin's `card`). */
export function cardLabel(card) {
  const expiry = card.exp_month && card.exp_year ? ` · Expires ${String(card.exp_month).padStart(2, '0')}/${String(card.exp_year).slice(-2)}` : '';

  return `${card.brand ?? 'Card'} ending ${card.last_four}${expiry}`;
}

/** The Card row of a membership or subscription, when it has one. */
export default function CardRow({ card }) {
  if (!card) return null;

  return (
    <li className="prx-row">
      <span>Card</span>
      <span>{cardLabel(card)}</span>
    </li>
  );
}
