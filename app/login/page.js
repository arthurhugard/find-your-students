'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) { setError(authError.message); setLoading(false); return; }

    // figure out which dashboard this user belongs to
    const { data: business } = await supabase.from('businesses').select('id').eq('id', data.user.id).maybeSingle();
    router.push(business ? '/business/dashboard' : '/student/dashboard');
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-12">
      <form onSubmit={handleSubmit} className="ticket-edge bg-ticket border border-ticket-line rounded-ticket p-8 w-full max-w-sm">
        <h1 className="font-display text-2xl text-ink mb-6">Log in</h1>

        <div className="space-y-4">
          <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
          <input required type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
        </div>

        {error && <p className="text-ember text-sm mt-4">{error}</p>}

        <button disabled={loading} className="mt-6 w-full bg-ink text-ticket font-display uppercase tracking-wide text-sm py-3 rounded-ticket">
          {loading ? 'Logging in…' : 'Log in'}
        </button>

        <p className="text-sm text-charcoal/70 mt-6 text-center">
          No account? <Link href="/signup/business" className="underline">Business signup</Link> · <Link href="/signup/student" className="underline">Student signup</Link>
        </p>
      </form>
    </main>
  );
}
