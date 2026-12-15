import { Seo } from '@/components/Seo';
import { Container, PageHeader, Section } from '@/components/ui';
import { EnquiryForm } from '@/features/lead-forms';
import { useSiteSettings } from '@/hooks';
import { mailtoHref, telHref, whatsappHref } from '@/lib/contact';

const DETAIL_LABELS = ['Phone', 'WhatsApp', 'Email', 'Hours'] as const;

function ContactDetailsSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading contact details…</span>
      <dl className="divide-y divide-line" aria-hidden="true">
        {DETAIL_LABELS.map((label) => (
          <div key={label} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
            <dt className="text-sm font-medium text-charcoal">{label}</dt>
            <dd
              className={`w-40 animate-pulse rounded bg-line/60 ${label === 'Hours' ? 'h-10' : 'h-6'}`}
            />
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function ContactPage() {
  const { data: settings, isPending, isError } = useSiteSettings();

  return (
    <>
      <Seo
        title="Contact"
        description="Contact K Pearl Agency by phone, WhatsApp or email. Viewings and meetings by appointment."
        path="/contact"
      />
      <PageHeader
        eyebrow="Contact"
        title="Talk to K Pearl"
        lede="Call or message us about a property, a viewing, or our services. We aim to reply promptly."
      />

      <Section>
        <Container className="max-w-2xl px-0">
          {/* Same rows as the loaded list, so nothing below shifts when it arrives. */}
          {isPending ? <ContactDetailsSkeleton /> : null}
          {isError ? (
            <p className="text-muted">We couldn’t load the contact details just now.</p>
          ) : null}

          {settings ? (
            <dl className="divide-y divide-line">
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                <dt className="text-sm font-medium text-charcoal">Phone</dt>
                <dd>
                  <a
                    href={telHref(settings.phone)}
                    className="text-gold-deep underline underline-offset-4"
                  >
                    {settings.phone}
                  </a>
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                <dt className="text-sm font-medium text-charcoal">WhatsApp</dt>
                <dd>
                  <a
                    href={whatsappHref(settings.whatsapp)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-gold-deep underline underline-offset-4"
                  >
                    Message on WhatsApp
                  </a>
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                <dt className="text-sm font-medium text-charcoal">Email</dt>
                <dd>
                  <a
                    href={mailtoHref(settings.email, 'Website enquiry — K Pearl Agency')}
                    className="text-gold-deep underline underline-offset-4"
                  >
                    {settings.email}
                  </a>
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                <dt className="text-sm font-medium text-charcoal">Hours</dt>
                <dd className="text-right text-sm text-charcoal">
                  {settings.hoursWeekday}
                  <br />
                  {settings.hoursWeekend}
                </dd>
              </div>
            </dl>
          ) : null}

          {settings?.byAppointment ? (
            <p className="border-t border-line py-4 text-sm text-muted">
              Viewings and meetings are arranged by appointment.
            </p>
          ) : null}

          <div className="mt-10 border-t border-line pt-8">
            <h2 className="text-2xl">Send us a message</h2>
            <p className="mt-2 text-sm text-muted">
              Prefer to write? Fill this in and we&rsquo;ll get back to you.
            </p>
            <div className="mt-6 max-w-lg">
              <EnquiryForm type="general" />
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
