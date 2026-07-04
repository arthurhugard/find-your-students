import Link from 'next/link';

export default function Landing() {
  return (
    <main className="min-h-screen">
      <header className="max-w-6xl mx-auto px-6 pt-8 pb-4 flex items-center justify-between">
        <span className="font-display text-xl text-ink tracking-tight">Find Your Students</span>
        <Link href="/login" className="text-sm font-medium text-ink underline underline-offset-4">
          Log in
        </Link>
      </header>

      <section className="max-w-6xl mx-auto px-6 pt-10 pb-16 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-ember mb-4">
          Lyon · Institut Life &amp; hospitality schools
        </p>
        <h1 className="font-display text-4xl md:text-6xl text-ink leading-[1.05] max-w-3xl mx-auto">
          Short-staffed tonight? Fire the ticket.
        </h1>
        <p className="text-charcoal/80 max-w-xl mx-auto mt-5 text-lg">
          Restaurants and hotels post open shifts. Hospitality students claim
          them first-come, first-served. Pay goes up the later you post —
          same as any kitchen running behind.
        </p>
      </section>

      {/* Signature element: two tear-off tickets */}
      <section className="max-w-4xl mx-auto px-6 pb-24 grid md:grid-cols-2 gap-6">
        <div className="ticket-edge bg-ticket border border-ticket-line rounded-ticket p-8 flex flex-col">
          <p className="font-mono text-xs uppercase tracking-wide text-charcoal/50 mb-2">Order in</p>
          <h2 className="font-display text-2xl text-ink mb-3">I'm a business</h2>
          <p className="text-charcoal/80 mb-6 flex-1">
            Post the shift you're missing — role, time, pay — and get it
            filled by a vetted hospitality student, often within hours.
          </p>
          <Link
            href="/signup/business"
            className="bg-ink text-ticket font-display uppercase tracking-wide text-sm py-3 rounded-ticket text-center"
          >
            Post a mission
          </Link>
        </div>

        <div className="ticket-edge bg-ticket border border-ticket-line rounded-ticket p-8 flex flex-col">
          <p className="font-mono text-xs uppercase tracking-wide text-charcoal/50 mb-2">Order out</p>
          <h2 className="font-display text-2xl text-ink mb-3">I'm a student</h2>
          <p className="text-charcoal/80 mb-6 flex-1">
            Browse paid shifts near you, claim the ones that fit your
            schedule, and get paid straight after — urgent shifts pay more.
          </p>
          <Link
            href="/signup/student"
            className="bg-ember text-ticket font-display uppercase tracking-wide text-sm py-3 rounded-ticket text-center"
          >
            Find a mission
          </Link>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="border-t border-ticket-line pt-10 grid md:grid-cols-3 gap-8 text-center">
          <div>
            <p className="font-display text-3xl text-ink mb-1">1.0×</p>
            <p className="text-sm text-charcoal/70">Standard pay, posted 3+ days out</p>
          </div>
          <div>
            <p className="font-display text-3xl text-amber mb-1">1.15–1.3×</p>
            <p className="text-sm text-charcoal/70">Soon / Urgent, posted within 3 days or 24h</p>
          </div>
          <div>
            <p className="font-display text-3xl text-ember mb-1">1.5×</p>
            <p className="text-sm text-charcoal/70">Critical, posted same-day</p>
          </div>
        </div>
      </section>
    </main>
  );
}
