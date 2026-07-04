import { NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function POST(req) {
  const { missionId } = await req.json();
  const supabase = createRouteHandlerClient({ cookies });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const { data: student } = await supabase.from('students').select('id, stripe_connect_onboarded').eq('id', user.id).maybeSingle();
  if (!student) return NextResponse.json({ error: 'Only students can accept missions' }, { status: 403 });

  // The accept_mission() Postgres function does the update inside a single
  // atomic statement (status = 'open' -> 'accepted'), so if two students
  // race for the same mission, only the first UPDATE matches a row and the
  // second call raises the "no longer available" exception.
  const { data, error } = await supabase.rpc('accept_mission', {
    p_mission_id: missionId,
    p_student_id: user.id,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 409 });

  return NextResponse.json({ mission: data, stripeOnboarded: student.stripe_connect_onboarded });
}
