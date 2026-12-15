const styles = {
  ok:  'bg-moss-tint text-moss',
  low: 'bg-amber-tint text-amber',
  out: 'bg-brick-tint text-brick',
  archived: 'bg-paper text-ink-mute',
};
const text = { ok: 'In stock', low: 'Low stock', out: 'Out of stock', archived: 'Archived' };

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}>
      {text[status]}
    </span>
  );
}
