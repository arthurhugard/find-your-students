'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function StudentSignup() {
  const router = useRouter();
  const [form, setForm] = useState({
    email: '', password: '', full_name: '', school: 'Institut Life',
    skills: '', bio: '', phone: '',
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

    const { error: profileError } = await supabase.from('students').insert({
      id: data.user.id,
      full_name: form.full_name,
      school: form.school,
      skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
      bio: form.bio,
      phone: form.phone,
    });
    if (profileError) { setError(profileError.message); setLoading(false); return; }

    router.push('/student/dashboard');
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-12">
      <form onSubmit={handleSubmit} className="ticket-edge bg-ticket border border-ticket-line rounded-ticket p-8 w-full max-w-md">
        <h1 className="font-display text-2xl text-ink mb-1">Create your student account</h1>
        <p className="text-sm text-charcoal/70 mb-6">Start claiming paid shifts near you.</p>

        <div className="space-y-4">
          <Field label="Full name">
            <input required value={form.full_name} onChange={update('full_name')} className="input" />
          </Field>
          <Field label="School">
            <input required value={form.school} onChange={update('school')} className="input" />
          </Field>
          <Field label="Skills (comma separated)">
            <input value={form.skills} onChange={update('skills')} className="input" placeholder="waiting, bartending, breakfast service" />
          </Field>
          <Field label="Short bio">
            <textarea value={form.bio} onChange={update('bio')} className="input" rows={3} />
          </Field>
          <Field label="Phone">
            <input value={form.phone} onChange={update('phone')} className="input" />
          </Field>
          <Field label="Email">
            <input required type="email" value={form.email} onChange={update('email')} className="input" />
          </Field>
          <Field label="Password">
            <input required type="password" minLength={6} value={form.password} onChange={update('password')} className="input" />
          </Field>
        </div>

        {error && <p className="text-ember text-sm mt-4">{error}</p>}

        <button disabled={loading} className="mt-6 w-full bg-ember text-ticket font-display uppercase tracking-wide text-sm py-3 rounded-ticket">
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
