'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { ROLE_LABELS } from '@/lib/urgency';
import MissionTicket from '@/components/MissionTicket';

export default function StudentDashboard() {
  const [userId, setUserId] = useState(null);
  const [open, setOpen] = useState([]);
  const [mine, setMine] = useState([]);
  const [roleFilter, setRoleFilter] = useState('all');
  const [tab, setTab] = useState('browse');

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUserId(data.user.id);
        loadOpen();
        loadMine(data.user.id);
      }
    });
  }, []);

  async function loadOpen() {
    const { data } = await supabase.from('missions').select('*').eq('status', 'open').order('starts_at');
    setOpen(data || []);
  }

  async function loadMine(id) {
    const { data } = await supabase.from('missions').select('*').eq('accepted_by', id).order('starts_at', { ascending: false });
    setMine(data || []);
  }

  const filtered = roleFilter === 'all' ? open : open.filter((m) => m.role === roleFilter);
  const totalEarnings = mine.filter((m) => m.status === 'completed').reduce((sum, m) => sum + Number(m.final_pay), 0);

  return (
    <main className="min-h-screen max-w-5xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl text-ink mb-6">Student dashboard</h1>

      <div className="flex gap-2 mb-6 font-mono text-sm">
        {['browse', 'accepted', 'earnings'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-ticket uppercase tracking-wide ${tab === t ? 'bg-ink text-ticket' : 'bg-ticket border border-ticket-line text-charcoal'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'browse' && (
        <>
          <div className="mb-6">
            <select className="input max-w-xs" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="all">All roles</option>
              {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          {filtered.length === 0 && <p className="text-charcoal/60 text-sm">No open missions match right now — check back soon.</p>}
          <div className="grid md:grid-cols-2 gap-4">
            {filtered.map((m) => <MissionTicket key={m.id} mission={m} />)}
          </div>
        </>
      )}

      {tab === 'accepted' && (
        <div className="grid md:grid-cols-2 gap-4">
          {mine.filter((m) => m.status === 'accepted').map((m) => <MissionTicket key={m.id} mission={m} />)}
          {mine.filter((m) => m.status === 'accepted').length === 0 && <p className="text-charcoal/60 text-sm">Nothing accepted yet.</p>}
        </div>
      )}

      {tab === 'earnings' && (
        <div>
          <div className="ticket-edge bg-ticket border border-ticket-line rounded-ticket p-6 mb-6 inline-block">
            <p className="text-xs font-mono uppercase tracking-wide text-charcoal/60">Total earned</p>
            <p className="font-display text-3xl text-ink">€{totalEarnings.toFixed(2)}</p>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {mine.filter((m) => m.status === 'completed').map((m) => <MissionTicket key={m.id} mission={m} />)}
          </div>
        </div>
      )}
    </main>
  );
}
