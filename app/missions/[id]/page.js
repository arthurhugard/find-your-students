'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { getUrgencyTier, hoursUntil, ROLE_LABELS } from '@/lib/urgency';
import UrgencyTag from '@/components/UrgencyTag';

export default function MissionDetail() {
  const { id } = useParams();
  const router = useRouter();
  const [mission, setMission] = useState(null);
  const [business, setBusiness] = useState(null);
  const [isStudent, setIsStudent] = useState(false);
  const [message, setMessage] = useState('');
  const [accepting, setAccepting] = useState(false);

  useEffect(() => {
    load();
  }, [id]);

  async function load() {
    const { data: m } = await supabase.from('missions').select('*').eq('id', id).single();
    setMission(m);
    if (m) {
      const { data: b } = await supabase.from('businesses').select('*').eq('id', m.business_id).single();
      setBusiness(b);
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: student } = await supabase.from('students').select('id').eq('id', user.id).maybeSingle();
      setIsStudent(!!student);
    }
  }

  async function handleAccept() {
    setAccepting(true);
    setMessage('');
    const res = await fetch('/api/missions/accept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ missionId: id }),
    });
    const result = await res.json();
    if (!res.ok) {
      setMessage(result.error);
    } else if (result.stripeOnboarded === false) {
      router.push('/student/dashboard?connectPayouts=1');
    } else {
      setMessage('Mission accepted — see you there.');
      load();
    }
    setAccepting(false);
  }

  if (!mission) return <main className="p-10 text-charcoal/60">Loading…</main>;

  const tier = getUrgencyTier(hoursUntil(mission.starts_at));
  const start = new Date(mission.starts_at);

  return (
    <main className="min-h-screen max-w-2xl mx-auto px-6 py-10">
      <div className="ticket-edge bg-ticket border border-ticket-line rounded-ticket p-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="font-display text-3xl text-ink">{ROLE_LABELS[mission.role] || mission.role}</h1>
            {business && <p className="text-charcoal/70 mt-1">{business.name} · {business.address}</p>}
          </div>
          <UrgencyTag tier={tier} />
        </div>

        <div className="border-t border-dashed border-ticket-line pt-4 grid grid-cols-2 gap-y-2 font-mono text-sm">
          <span className="opacity-60">Starts</span>
          <span>{start.toLocaleString('en-GB')}</span>
          <span className="opacity-60">Duration</span>
          <span>{mission.duration_hours}h</span>
          <span className="opacity-60">Pay</span>
          <span className="text-base font-medium">€{mission.final_pay}</span>
          <span className="opacity-60">Status</span>
          <span className="capitalize">{mission.status}</span>
        </div>

        {mission.requirements && (
          <p className="mt-4 text-sm text-charcoal/80"><strong>Requirements:</strong> {mission.requirements}</p>
        )}

        {isStudent && mission.status === 'open' && (
          <button onClick={handleAccept} disabled={accepting}
            className="mt-6 w-full bg-ember text-ticket font-display uppercase tracking-wide text-sm py-3 rounded-ticket">
            {accepting ? 'Claiming…' : 'Accept this mission'}
          </button>
        )}

        {message && <p className="mt-4 text-sm text-charcoal/80">{message}</p>}
      </div>
    </main>
  );
}
