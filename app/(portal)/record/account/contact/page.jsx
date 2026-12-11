import ContactForm from '@/components/account/ContactForm';
import BackLink from '@/components/ui/BackLink';
import Screen from '@/components/ui/Screen';

export const dynamic = 'force-dynamic';

/**
 * Account → Contact details: the phone the care team calls and an emergency
 * contact, on the clinical record. Read live (`GET /patient/profile`) and
 * saved through the admin; identity changes go through the care team.
 */
export default function ContactPage() {
  return (
    <>
      <BackLink href="/record/account" label="Account" />
      <Screen title="Contact details" path="/patient/profile" rowsOf={(data) => (data ? [data] : [])} empty="">
        {(rows, data) => (
          <>
            <p className="prx-muted">
              These are on your clinical record. To change your name, date of birth or email, message your care team so they can
              check it.
            </p>
            <ContactForm initial={data} />
          </>
        )}
      </Screen>
    </>
  );
}
