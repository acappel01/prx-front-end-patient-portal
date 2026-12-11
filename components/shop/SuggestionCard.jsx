import HandoffButton from '@/components/checkout/HandoffButton';
import Icon from '@/components/ui/Icon';
import { money } from '@/lib/format';
import { imageAllowed, warnIfImageBlocked } from '@/lib/securityHeaders';

/**
 * One suggestion on the Shop screen: what it is, which of the patient's goals
 * it serves, its price, and whether it needs a prescription or a lab test.
 * Buy puts it in a cart at the storefront checkout, signed in (HandoffButton);
 * Details opens its storefront page.
 *
 * The admin already ranked and filtered it (the quiz plan's own rules), so
 * nothing here decides what is suitable.
 */
export default function SuggestionCard({ item, best = false }) {
  const price = item.price?.effective;
  // Catalog images are admin-hosted, which img-src allows; anything else would
  // show as a broken image, so it is logged once and the icon shows instead.
  warnIfImageBlocked(item.image_url, 'product image');
  const image = item.image_url && imageAllowed(item.image_url) ? item.image_url : null;

  return (
    <article className="prx-card prx-suggestion">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin-hosted, any format, no optimiser (next.config.mjs)
        <img className="prx-suggestion__image" src={image} alt="" loading="lazy" />
      ) : (
        <span className="prx-suggestion__image prx-suggestion__image--empty" aria-hidden="true">
          <Icon name="shop" size={28} />
        </span>
      )}

      <div className="prx-suggestion__body">
        <div className="prx-suggestion__chips">
          {best ? <span className="prx-chip prx-chip--best">Best match</span> : null}
          {item.kind === 'package' ? <span className="prx-chip">Bundle</span> : null}
          {item.rx_required ? <span className="prx-chip">Prescription</span> : null}
          {item.requires_lab ? <span className="prx-chip">Lab test needed</span> : null}
        </div>

        <h3 className="prx-suggestion__name">{item.name}</h3>
        {item.subtitle ? <p className="prx-suggestion__subtitle">{item.subtitle}</p> : null}
        {item.why?.length ? <p className="prx-suggestion__why">For {item.why.join(' and ')}</p> : null}
        {item.summary ? <p className="prx-suggestion__summary">{item.summary}</p> : null}

        <div className="prx-suggestion__foot">
          {typeof price === 'number' ? (
            <p className="prx-suggestion__price">
              {item.price.sale !== null && item.price.retail !== null && item.price.retail > price ? <s>{money(item.price.retail)}</s> : null}
              <strong>{money(price)}</strong>
              {item.price.suffix ? <span className="prx-row__meta"> {item.price.suffix}</span> : null}
            </p>
          ) : null}

          <div className="prx-suggestion__actions">
            <HandoffButton
              path="/patient/shop/checkout"
              body={{ type: item.kind, id: item.id }}
              label="Buy"
              busyLabel="Opening checkout…"
              wrapperClass="prx-suggestion__buy"
            />
            {item.url ? (
              <a className="prx-suggestion__details" href={item.url} target="_blank" rel="noopener noreferrer">
                Details
                <Icon name="external" size={16} />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
