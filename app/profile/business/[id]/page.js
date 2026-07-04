'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function BusinessProfile() {
  const { id } = useParams();
  const [business, setBusiness] = useState(null);
  const [avgRating, setAvgRating] = useState(null);
  const [missionCount, setMissionCount] = useState(0);

  useEffect(() => {
    supabase.from('businesses').select('*').eq('id', id).single().then(({ data }) => setBusiness(data));

    supabase.from('missions').select('id').eq('business_id', id).eq('status', 'completed').then(async ({ data: completed }) => {
      setMissionCount(completed?.length || 0);
      const missionIds = (completed || []).map((m) => m.id);
      if (missionIds.length) {
        const { data: ratings } = await supabase.from('ratings').select('rating').eq('rater_type', 'student').in('mission_id', missionIds);
        if (ratings?.length) setAvgRating(ratings.reduce((s, r) => s + r.rating, 0) / ratings.length);
      }
    });
  }, [id]);

  if (!business) return <main className="p-10 text-charcoal/60">Loading…</main>;

  return (
    <main className="min-h-screen max-w-xl mx-auto px-6 py-10">
      <div className="ticket-edge bg-ticket border border-ticket-line rounded-ticket p-8">
        <h1 className="font-display text-2xl text-ink">{business.name}</h1>
        <p className="text-charcoal/70 capitalize">{business.establishment_type} · {business.address}</p>

        <div className="flex gap-6 mt-4 font-mono text-sm">
          <div><span className="opacity-60">Rating</span><br />{avgRating ? `${avgRating.toFixed(1)} / 5` : 'No ratings yet'}</div>
          <div><span className="opacity-60">Missions completed</span><br />{missionCount}</div>
        </div>
      </div>
    </main>
  );
}
