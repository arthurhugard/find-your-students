'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function StudentProfile() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [avgRating, setAvgRating] = useState(null);
  const [completedCount, setCompletedCount] = useState(0);

  useEffect(() => {
    supabase.from('students').select('*').eq('id', id).single().then(({ data }) => setStudent(data));

    supabase.from('missions').select('id').eq('accepted_by', id).eq('status', 'completed').then(async ({ data: completed }) => {
      setCompletedCount(completed?.length || 0);
      const missionIds = (completed || []).map((m) => m.id);
      if (missionIds.length) {
        const { data: ratings } = await supabase.from('ratings').select('rating').eq('rater_type', 'business').in('mission_id', missionIds);
        if (ratings?.length) setAvgRating(ratings.reduce((s, r) => s + r.rating, 0) / ratings.length);
      }
    });
  }, [id]);

  if (!student) return <main className="p-10 text-charcoal/60">Loading…</main>;

  return (
    <main className="min-h-screen max-w-xl mx-auto px-6 py-10">
      <div className="ticket-edge bg-ticket border border-ticket-line rounded-ticket p-8">
        <h1 className="font-display text-2xl text-ink">{student.full_name}</h1>
        <p className="text-charcoal/70">{student.school}</p>

        <div className="flex gap-6 mt-4 font-mono text-sm">
          <div><span className="opacity-60">Rating</span><br />{avgRating ? `${avgRating.toFixed(1)} / 5` : 'No ratings yet'}</div>
          <div><span className="opacity-60">Missions completed</span><br />{completedCount}</div>
        </div>

        {student.skills?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {student.skills.map((s) => (
              <span key={s} className="bg-sage-bg text-sage text-xs font-mono px-2 py-1 rounded-ticket">{s}</span>
            ))}
          </div>
        )}

        {student.bio && <p className="mt-4 text-sm text-charcoal/80">{student.bio}</p>}
      </div>
    </main>
  );
}
