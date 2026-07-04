import { NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { stripe, COMMISSION_RATE } from '@/lib/stripe';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

// Business pays for a completed mission. Stripe splits the payment
// automatically: the student's connected account receives (gross - commission)
// directly, and the platform keeps `application_fee_amount` — no manual
// transfer step needed.
export async function POST(req) {
  const { missionId } = await req.json();
  const supabase = createRouteHandlerClient({ cookies });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const { data: mission } = await supabaseAdmin.from('missions').select('*').eq('id', missionId).single();
  if (!mission) return NextResponse.json({ error: 'Mission not found' }, { status: 404 });
  if (mission.business_id !== user.id) return NextResponse.json({ error: 'Not your mission' }, { status: 403 });
  if (mission.status !== 'completed') return NextResponse.json({ error: 'Mission must be marked completed before payment' }, { status: 400 });

  const { data: student } = await supabaseAdmin.from('students').select('stripe_connect_account_id').eq('id', mission.accepted_by).single();
  if (!student?.stripe_connect_account_id) return NextResponse.json({ error: 'Student has not connected a payout account yet' }, { status: 400 });

  const grossAmount = Number(mission.final_pay);
  const commissionAmount = Math.round(grossAmount * COMMISSION_RATE * 100) / 100;
  const grossCents = Math.round(grossAmount * 100);
  const commissionCents = Math.round(commissionAmount * 100);

  const paymentIntent = await stripe.paymentIntents.create({
    amount: grossCents,
    currency: 'eur',
    application_fee_amount: commissionCents,
    transfer_data: { destination: student.stripe_connect_account_id },
    metadata: { mission_id: missionId },
  });

  await supabaseAdmin.from('payments').insert({
    mission_id: missionId,
    stripe_payment_intent_id: paymentIntent.id,
    gross_amount: grossAmount,
    commission_amount: commissionAmount,
    student_payout_amount: grossAmount - commissionAmount,
    status: 'pending',
  });

  return NextResponse.json({ clientSecret: paymentIntent.client_secret });
}
