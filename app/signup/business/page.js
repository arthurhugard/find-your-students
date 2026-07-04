'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function BusinessSignup() {
  const router = useRouter();
  const [form, setForm] = useState({
    email: '', password: '', name: '', establishment_type: 'restaurant',
    address: '', contact_phone: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { data, error: authError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
    });
    if (authError) { setError(authError.message); setLoading(false); return; }

    const { error: profileError } = await supabase.from('businesses').insert({
      id: data.user.id,
      name: form.name,
      establishment_type: form.establishment_type,
      address: form.address,
      contact_phone: form.contact_phone,
    });
    if (profileError) { setError(profileError.message); setLoading(false); return; }

    router.push('/business/dashboard');
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-12">
      <form onSubmit={handleSubmit} className="ticket-edge bg-ticket border border-ticket-line rounded-ticket p-8 w-full max-w-md">
        <h1 className="font-display text-2xl text-ink mb-1">Create your business account</h1>
        <p className="text-sm text-charcoal/70 mb-6">Start posting missions in a couple of minutes.</p>

        <div className="space-y-4">
          <Field label="Establishment name">
            <input required value={form.name} onChange={update('name')} className="input" />
          </Field>
          <Field label="Type">
            <select value={form.establishment_type} onChange={update('establishment_type')} className="input">
              <option value="restaurant">Restaurant</option>
              <option value="hotel">Hotel</option>
              <option value="event_venue">Event venue</option>
            </select>
          </Field>
          <Field label="Address">
            <input required value={form.address} onChange={update('address')} className="input" placeholder="Lyon" />
          </Field>
          <Field label="Contact phone">
            <input value={form.contact_phone} onChange={update('contact_phone')} className="input" />
          </Field>
          <Field label="Email">
            <input required type="email" value={form.email} onChange={update('email')} className="input" />
          </Field>
          <Field label="Password">
            <input required type="password" minLength={6} value={form.password} onChange={update('password')} className="input" />
          </Field>
        </div>

        {error && <p className="text-ember text-sm mt-4">{error}</p>}

        <button disabled={loading} className="mt-6 w-full bg-ink text-ticket font-display uppercase tracking-wide text-sm py-3 rounded-ticket">
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </main>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-xs font-mono uppercase tracking-wide text-charcoal/60">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
