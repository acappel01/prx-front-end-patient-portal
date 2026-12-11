import BackLink from '@/components/ui/BackLink';
import Icon from '@/components/ui/Icon';
import LocalTime from '@/components/ui/LocalTime';
import Screen from '@/components/ui/Screen';

export const dynamic = 'force-dynamic';

function size(bytes) {
  if (typeof bytes !== 'number' || bytes <= 0) return null;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Record → Documents (PRX-6d): what the provider shares with the patient —
 * visit summaries, lab reports once released and similar. The provider
 * decides what is visible; the admin allow-lists each row.
 *
 * Each row opens through `app/api/documents/[id]`, which asks for a signed
 * link at the moment of the tap, so no link sits in the page.
 */
export default function DocumentsPage() {
  return (
    <>
      <BackLink />
      <Screen title="Your documents" path="/patient/documents" empty="When your care team shares a document with you, it appears here.">
        {(rows) => (
          <ul className="prx-rows prx-record-links">
            {rows.map((doc) => (
              <li className="prx-row" key={doc.id}>
                <a href={`/api/documents/${doc.id}`} target="_blank" rel="noopener noreferrer">
                  <span className="prx-doc">
                    <Icon name="file" />
                    <span>
                      {doc.title || doc.file_name || 'Document'}
                      <br />
                      <span className="prx-row__meta">
                        {[doc.category_label ?? doc.document_type_label, size(doc.file_size_bytes)].filter(Boolean).join(' · ')}
                        {doc.created_at ? (
                          <>
                            {' · '}
                            <LocalTime value={doc.created_at} format="date" />
                          </>
                        ) : null}
                      </span>
                    </span>
                  </span>
                  <span className="prx-visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </Screen>
    </>
  );
}
