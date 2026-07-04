import Link from 'next/link';
import { getUrgencyTier, hoursUntil, ROLE_LABELS } from '@/lib/urgency';
import UrgencyTag from './UrgencyTag';

export default function MissionTicket({ mission, businessName }) {
  const tier = getUrgencyTier(hoursUntil(mission.starts_at));
  const start = new Date(mission.starts_at);

  return (
    <Link href={`/missions/${mission.id}`} className="block">
      <div className="ticket-edge bg-ticket border border-ticket-line rounded-ticket p-5 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <p className="font-display text-lg text-ink leading-none">
              {ROLE_LABELS[mission.role] || mission.role}
            </p>
            {businessName && <p className="text-sm text-charcoal/70 mt-1">{businessName}</p>}
          </div>
          <UrgencyTag tier={tier} />
        </div>

        <div className="border-t border-dashed border-ticket-line pt-3 grid grid-cols-2 gap-y-1 font-mono text-sm text-charcoal">
          <span className="opacity-60">Starts</span>
          <span>{start.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })} · {start.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
          <span className="opacity-60">Duration</span>
          <span>{mission.duration_hours}h</span>
          <span className="opacity-60">Pay</span>
          <span className="text-base font-medium">€{mission.final_pay}</span>
        </div>
      </div>
    </Link>
  );
}
