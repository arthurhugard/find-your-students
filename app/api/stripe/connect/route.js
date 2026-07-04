import { NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { stripe } from '@/lib/stripe';

// Creates (or reuses) a Stripe Express connected account for the logged-in
// student and returns an onboarding link. The student is redirected there
// to enter their bank details; Stripe handles all KYC.
export async function POST() {
  const supabase = createRouteHandlerClient({ cookies });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const { data: student } = await supabase.from('students').select('*').eq('id', user.id).single();
  if (!student) return NextResponse.json({ error: 'Student profile not found' }, { status: 404 });

  let accountId = student.stripe_connect_account_id;

  if (!accountId) {
    const account = await stripe.accounts.create({
      type: 'express',
      country: 'FR',
      email: user.email,
      capabilities: { transfers: { requested: true } },
      business_type: 'individual',
    });
    accountId = account.id;
    await supabase.from('students').update({ stripe_connect_account_id: accountId }).eq('id', user.id);
  }

  const link = await stripe.accountLinks.create({
    account: accountId,
    refresh_url: `${process.env.NEXT_PUBLIC_SITE_URL}/student/dashboard?connectPayouts=1`,
    return_url: `${process.env.NEXT_PUBLIC_SITE_URL}/student/dashboard?connected=1`,
    type: 'account_onboarding',
  });

  return NextResponse.json({ url: link.url });
}
