export const fmtDateTime = (iso) =>
  new Date(iso).toLocaleString(undefined, {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

export const fmtTime = (iso) =>
  new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

export const signed = (n) => (n > 0 ? `+${n}` : `${n}`);

export function stockStatus(p) {
  if (p.current_quantity === 0) return 'out';
  if (p.current_quantity <= p.reorder_level) return 'low';
  return 'ok';
}

export const friendlyError = (error) => error?.message || 'Something went wrong. Try again.';
