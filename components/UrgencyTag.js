export default function UrgencyTag({ tier }) {
  return (
    <span
      className={`stamp inline-block ${tier.tagBg} ${tier.tagText} font-display uppercase tracking-wide text-xs px-2 py-1 border border-current rounded-ticket`}
    >
      {tier.label}
    </span>
  );
}
