'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

// NOTE: for v1 this page has no role gate beyond being logged in — add a
// simple `is_admin` check on your own user before sharing this URL.
export default function Admin() {
  const [payments, setPayments] = useState([]);
  const [missions, setMissions] = useState([]);

  useEffect(() => {
    supabase.from('payments').select('*').order('created_at', { ascending: false }).then(({ data }) => setPayments(data || []));
    supabase.from('missions').select('*').order('created_at', { ascending: false }).then(({ data }) => setMissions(data || []));
  }, []);

  const totalCommission = payments.filter((p) => p.status === 'paid').reduce((s, p) => s + Number(p.commission_amount), 0);

  return (
    <main className="min-h-screen max-w-5xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl text-ink mb-6">Admin</h1>

      <div className="ticket-edge bg-ticket border border-ticket-line rounded-ticket p-6 mb-10 inline-block">
        <p className="text-xs font-mono uppercase tracking-wide text-charcoal/60">Commission earned (paid)</p>
        <p className="font-display text-3xl text-ink">€{totalCommission.toFixed(2)}</p>
      </div>

      <h2 className="font-display text-xl text-ink mb-3">Payments</h2>
      <table className="w-full text-sm font-mono mb-10">
        <thead className="text-left text-charcoal/60">
          <tr><th className="py-2">Mission</th><th>Gross</th><th>Commission</th><th>Student payout</th><th>Status</th></tr>
        </thead>
        <tbody>
          {payments.map((p) => (
            <tr key={p.id} className="border-t border-ticket-line">
              <td className="py-2">{p.mission_id.slice(0, 8)}</td>
              <td>€{p.gross_amount}</td>
              <td>€{p.commission_amount}</td>
              <td>€{p.student_payout_amount}</td>
              <td className="capitalize">{p.status}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="font-display text-xl text-ink mb-3">All missions</h2>
      <table className="w-full text-sm font-mono">
        <thead className="text-left text-charcoal/60">
          <tr><th className="py-2">Role</th><th>Starts</th><th>Pay</th><th>Status</th></tr>
        </thead>
        <tbody>
          {missions.map((m) => (
            <tr key={m.id} className="border-t border-ticket-line">
              <td className="py-2">{m.role}</td>
              <td>{new Date(m.starts_at).toLocaleString('en-GB')}</td>
              <td>€{m.final_pay}</td>
              <td className="capitalize">{m.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
