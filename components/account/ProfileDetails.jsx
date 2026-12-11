import Link from 'next/link';
import { adminFetch } from '@/lib/adminApi';
import { phoneDisplay } from '@/lib/format';

/**
 * "Your details" on Record — name, date of birth, contact and patient number as
 * the clinical provider holds them.
 *
 * Read live on every visit (`GET /patient/profile`); the admin keeps only the
 * provider's identifiers, never a copy of the demographics. Contact details (the
 * phone the care team calls, an emergency contact) are edited on the provider's
 * record from Contact details; identity (name, date of birth, email) is
 * corrected by the care team, who verify it.
 *
 * Quiet on failure and for an account with no record yet.
 */
function formatDob(dob) {
  if (!dob) return null;

  // A date, not an instant: format without a timezone shift.
  const [year, month, day] = String(dob).slice(0, 10).split('-').map(Number);

  if (!year || !month || !day) return dob;

  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
}

export default async function ProfileDetails() {
  const result = await adminFetch('/patient/profile');

  if (!result?.ok || !result.data) return null;

  const profile = result.data;
  const name = [profile.first_name, profile.middle_name, profile.last_name].filter(Boolean).join(' ');
  const rows = [
    ['Name', name || null],
    ['Date of birth', formatDob(profile.dob)],
    ['Email', profile.email],
    ['Phone', phoneDisplay(profile.phone)],
    ['Patient number', profile.patient_number],
    [
      'Emergency contact',
      [profile.emergency_contact_name, profile.emergency_contact_relationship ? `(${profile.emergency_contact_relationship})` : null, phoneDisplay(profile.emergency_contact_phone)]
        .filter(Boolean)
        .join(' ') || null,
    ],
  ].filter(([, value]) => value);

  if (rows.length === 0) return null;

  return (
    <section className="prx-security" aria-labelledby="prx-details-heading">
      <h2 id="prx-details-heading">Your details</h2>
      <dl className="prx-details prx-card prx-details--card">
        {rows.map(([label, value]) => (
          <div className="prx-row" key={label}>
            <dt className="prx-row__meta">{label}</dt>
            <dd className="prx-security__what">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="prx-screen__action">
        <Link href="/record/account/contact">{profile.emergency_contact_name ? 'Change contact details' : 'Add an emergency contact'}</Link>
      </p>
      <p className="prx-security__note prx-muted">
        Name, date of birth or email wrong? <Link href="/talk">Message your care team</Link> and they&rsquo;ll update your record.
      </p>
    </section>
  );
}
