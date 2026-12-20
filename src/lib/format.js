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

export const friendlyError = (error) => {
  const message = error?.message?.toLowerCase();
  const errorDetails = [error?.message, error?.details, error?.hint]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (
    error?.code === '23505' &&
    (errorDetails.includes('products_sku_key') || errorDetails.includes('key (sku)='))
  ) {
    return 'A product with this SKU already exists.';
  }
  if (
    message?.includes('already registered') ||
    message?.includes('already been registered') ||
    message?.includes('email address is already')
  ) {
    return 'An account with this email already exists.';
  }
  if (message?.includes('password') && (message.includes('6') || message.includes('short') || message.includes('weak'))) {
    return 'Password must be at least 6 characters.';
  }
  if (message?.includes('invalid login credentials')) {
    return 'Email or password is incorrect.';
  }

  return error?.message || 'Something went wrong. Try again.';
};
