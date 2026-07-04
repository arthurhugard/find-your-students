// Urgency tiers: how far ahead a mission starts, relative to when it's posted,
// drives a suggested pay multiplier. Businesses can override within a bounded
// range, but the tag and multiplier are always computed the same way so
// students can trust what "Urgent" means across the whole platform.

export const URGENCY_TIERS = [
  {
    key: 'standard',
    label: 'Standard',
    minHours: 72,
    multiplier: 1.0,
    tagBg: 'bg-sage-bg',
    tagText: 'text-sage',
  },
  {
    key: 'soon',
    label: 'Soon',
    minHours: 24,
    multiplier: 1.15,
    tagBg: 'bg-amber-bg',
    tagText: 'text-amber',
  },
  {
    key: 'urgent',
    label: 'Urgent',
    minHours: 6,
    multiplier: 1.3,
    tagBg: 'bg-ember-bg',
    tagText: 'text-ember',
  },
  {
    key: 'critical',
    label: 'Urgent · Last-minute',
    minHours: 0,
    multiplier: 1.5,
    tagBg: 'bg-ember-bg',
    tagText: 'text-ember',
  },
];

// hoursUntilStart = (mission start time - now), in hours.
export function getUrgencyTier(hoursUntilStart) {
  for (const tier of URGENCY_TIERS) {
    if (hoursUntilStart >= tier.minHours) return tier;
  }
  return URGENCY_TIERS[URGENCY_TIERS.length - 1];
}

export function hoursUntil(dateIso) {
  const ms = new Date(dateIso).getTime() - Date.now();
  return ms / (1000 * 60 * 60);
}

// Suggested pay = base hourly rate for the role * tier multiplier * duration.
// Businesses can override the final figure within +/-20% of the suggestion.
export function suggestedPay({ baseHourlyRate, durationHours, startsAt }) {
  const tier = getUrgencyTier(hoursUntil(startsAt));
  const suggested = baseHourlyRate * tier.multiplier * durationHours;
  return {
    tier,
    suggestedTotal: Math.round(suggested * 100) / 100,
    minAllowed: Math.round(suggested * 0.8 * 100) / 100,
    maxAllowed: Math.round(suggested * 1.2 * 100) / 100,
  };
}

export const ROLE_BASE_RATES = {
  waiter: 13,
  bartender: 14,
  dishwasher: 12,
  breakfast_service: 12.5,
  kitchen_help: 13,
  event_staff: 13.5,
};

export const ROLE_LABELS = {
  waiter: 'Waiter / Waitress',
  bartender: 'Bartender',
  dishwasher: 'Dishwasher',
  breakfast_service: 'Breakfast service',
  kitchen_help: 'Kitchen help',
  event_staff: 'Event staff',
};
