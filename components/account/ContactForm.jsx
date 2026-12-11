'use client';

import { useState } from 'react';

import { phoneDisplay } from '@/lib/format';
import { fieldErrors, portalCall } from '@/lib/portalClient';

/**
 * The contact details on the clinical record a patient may change: the phone
 * their care team calls and an emergency contact. Saved to the provider's
 * record through the admin (`POST /patient/profile`), which forwards only
 * these fields. Name, date of birth and email are not here: the care team
 * verifies those.
 *
 * A blank field is left as it is (the provider keeps a value sent empty), so
 * the form says "change", never "clear".
 *
 * @param {object} props
 * @param {Record<string, string|null>} props.initial  the profile as read
 */
const FIELDS = [
  { name: 'phone', label: 'Phone your care team calls', type: 'tel', autoComplete: 'tel' },
  { name: 'emergency_contact_name', label: 'Name', type: 'text', autoComplete: 'off', group: true },
  { name: 'emergency_contact_relationship', label: 'Relationship', type: 'text', autoComplete: 'off', group: true, placeholder: 'e.g. Spouse' },
  { name: 'emergency_contact_phone', label: 'Phone', type: 'tel', autoComplete: 'off', group: true },
  { name: 'emergency_contact_email', label: 'Email', type: 'email', autoComplete: 'off', group: true, optional: true },
];

export default function ContactForm({ initial }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(FIELDS.map((f) => [f.name, (f.type === 'tel' ? phoneDisplay(initial?.[f.name]) : initial?.[f.name]) ?? '']))
  );
  const [errors, setErrors] = useState(/** @type {Record<string, string>} */ ({}));
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    setSaved(false);

    const body = Object.fromEntries(Object.entries(values).filter(([, value]) => String(value).trim() !== ''));
    const response = await portalCall('/patient/profile', { method: 'POST', body });

    setBusy(false);

    if (response.ok) {
      setSaved(true);

      return;
    }

    if (response.status === 422) {
      const found = fieldErrors(response.errors);
      setErrors(Object.keys(found).length > 0 ? found : { form: response.message ?? 'Please check the details.' });

      return;
    }

    setErrors({ form: response.message ?? 'We couldn’t save that. Please try again.' });
  }

  const field = (spec) => (
    <div className="prx-field" key={spec.name}>
      <label htmlFor={spec.name}>
        {spec.label} {spec.optional ? <span className="prx-muted">(optional)</span> : null}
      </label>
      <input
        id={spec.name}
        name={spec.name}
        type={spec.type}
        autoComplete={spec.autoComplete}
        placeholder={spec.placeholder}
        value={values[spec.name]}
        onChange={(event) => {
          setSaved(false);
          setValues((current) => ({ ...current, [spec.name]: event.target.value }));
        }}
        aria-invalid={errors[spec.name] ? 'true' : undefined}
        aria-describedby={errors[spec.name] ? `${spec.name}-error` : undefined}
      />
      {errors[spec.name] ? (
        <p className="prx-field__error" id={`${spec.name}-error`}>
          {errors[spec.name]}
        </p>
      ) : null}
    </div>
  );

  return (
    <form className="prx-card prx-form" onSubmit={onSubmit} noValidate>
      {errors.form ? (
        <p className="prx-form__error" role="alert">
          {errors.form}
        </p>
      ) : null}
      {saved ? (
        <p className="prx-notice" role="status">
          Saved to your record.
        </p>
      ) : null}

      {FIELDS.filter((f) => !f.group).map(field)}

      <fieldset className="prx-fieldset">
        <legend>Emergency contact</legend>
        <p className="prx-muted prx-field__hint">Someone your care team can call if they can&rsquo;t reach you in an emergency.</p>
        {FIELDS.filter((f) => f.group).map(field)}
      </fieldset>

      <button type="submit" className="prx-task__cta prx-form__submit" disabled={busy}>
        {busy ? 'Saving…' : 'Save'}
      </button>
    </form>
  );
}
