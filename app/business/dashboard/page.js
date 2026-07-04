'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { suggestedPay, ROLE_BASE_RATES, ROLE_LABELS } from '@/lib/urgency';
import MissionTicket from '@/components/MissionTicket';

export default function BusinessDashboard() {
  const [userId, setUserId] = useState(null);
  const [missions, setMissions] = useState([]);
  const [form, setForm] = useState({
    role: 'waiter', starts_at: '', duration_hours: 4, requirements: '', final_pay_override: '',
  });
  const [posting, setPosting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUserId(data.user.id);
        loadMissions(data.user.id);
      }
    });
  }, []);

  async function loadMissions(id) {
    const { data } = await supabase
      .from('missions')
      .select('*')
      .eq('business_id', id)
      .order('starts_at', { ascending: true });
    setMissions(data || []);
  }

  const preview = form.starts_at && form.duration_hours
    ? suggestedPay({
        baseHourlyRate: ROLE_BASE_RATES[form.role],
        durationHours: Number(form.duration_hours),
        startsAt: form.starts_at,
      })
    : null;

  async function handlePost(e) {
    e.preventDefault();
    setPosting(true);
    setMessage('');

    const finalPay = form.final_pay_override
      ? Number(form.final_pay_override)
      : preview?.suggestedTotal;

    const { error } = await supabase.from('missions').insert({
      business_id: userId,
      role: form.role,
      starts_at: new Date(form.starts_at).toISOString(),
      duration_hours: Number(form.duration_hours),
      base_hourly_rate: ROLE_BASE_RATES[form.role],
      final_pay: finalPay,
      requirements: form.requirements,
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage('Mission posted.');
      setForm({ role: 'waiter', starts_at: '', duration_hours: 4, requirements: '', final_pay_override: '' });
      loadMissions(userId);
    }
    setPosting(false);
  }

  return (
    <main className="min-h-screen max-w-5xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl text-ink mb-8">Business dashboard</h1>

      <section className="ticket-edge bg-ticket border border-ticket-line rounded-ticket p-6 mb-10">
        <h2 className="font-display text-xl text-ink mb-4">Post a mission</h2>
        <form onSubmit={handlePost} className="grid md:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-mono uppercase tracking-wide text-charcoal/60">Role</span>
            <select className="input mt-1" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-mono uppercase tracking-wide text-charcoal/60">Starts at</span>
            <input type="datetime-local" required className="input mt-1"
              value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
          </label>

          <label className="block">
            <span className="text-xs font-mono uppercase tracking-wide text-charcoal/60">Duration (hours)</span>
            <input type="number" min="1" step="0.5" required className="input mt-1"
              value={form.duration_hours} onChange={(e) => setForm({ ...form, duration_hours: e.target.value })} />
          </label>

          <label className="block">
            <span className="text-xs font-mono uppercase tracking-wide text-charcoal/60">
              Final pay override (optional{preview ? `, suggested €${preview.suggestedTotal}` : ''})
            </span>
            <input type="number" step="0.5" className="input mt-1"
              placeholder={preview ? `${preview.suggestedTotal}` : ''}
              min={preview?.minAllowed} max={preview?.maxAllowed}
              value={form.final_pay_override} onChange={(e) => setForm({ ...form, final_pay_override: e.target.value })} />
          </label>

          <label className="block md:col-span-2">
            <span className="text-xs font-mono uppercase tracking-wide text-charcoal/60">Requirements (optional)</span>
            <input className="input mt-1" value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} />
          </label>

          {preview && (
            <div className={`md:col-span-2 ${preview.tier.tagBg} ${preview.tier.tagText} rounded-ticket p-3 text-sm font-mono`}>
              {preview.tier.label} tier · ×{preview.tier.multiplier} · suggested total €{preview.suggestedTotal}
              (allowed range €{preview.minAllowed}–€{preview.maxAllowed})
            </div>
          )}

          <button disabled={posting} className="md:col-span-2 bg-ink text-ticket font-display uppercase tracking-wide text-sm py-3 rounded-ticket">
            {posting ? 'Posting…' : 'Post mission'}
          </button>
          {message && <p className="md:col-span-2 text-sm text-charcoal/70">{message}</p>}
        </form>
      </section>

      <section>
        <h2 className="font-display text-xl text-ink mb-4">Your missions</h2>
        {missions.length === 0 && <p className="text-charcoal/60 text-sm">No missions posted yet.</p>}
        <div className="grid md:grid-cols-2 gap-4">
          {missions.map((m) => <MissionTicket key={m.id} mission={m} />)}
        </div>
      </section>
    </main>
  );
}
