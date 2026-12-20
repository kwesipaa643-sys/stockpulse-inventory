import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient.js';
import { useToast } from '../components/Toast.jsx';
import { friendlyError } from '../lib/format.js';

const types = [
  { value: 'IN', label: 'Stock in', hint: 'Goods received' },
  { value: 'OUT', label: 'Stock out', hint: 'Sold or used' },
  { value: 'ADJUSTMENT', label: 'Adjustment', hint: 'Correct a count' },
];

export default function RecordMovement() {
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState(params.get('product') ?? '');
  const [type, setType] = useState('IN');
  const [quantity, setQuantity] = useState('');
  const [direction, setDirection] = useState('add'); // for adjustments
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.from('products').select('id, name, sku, unit, current_quantity').eq('is_active', true).order('name')
      .then(({ data }) => setProducts(data ?? []));
  }, []);

  const selected = products.find((p) => p.id === productId);
  const qty = Number(quantity) || 0;
  const delta = type === 'OUT' ? -qty : type === 'ADJUSTMENT' && direction === 'remove' ? -qty : qty;
  const after = selected ? selected.current_quantity + delta : null;

  async function submit(e) {
    e.preventDefault();
    if (!selected || !Number.isSafeInteger(qty) || qty < 1) {
      toast.error('Choose an active product and enter a positive whole-number quantity.');
      return;
    }
    if (type === 'ADJUSTMENT' && !note.trim()) {
      toast.error('A reason is required for adjustments.');
      return;
    }

    setBusy(true);
    const { error } = await supabase.rpc('record_stock_movement', {
      p_product_id: productId,
      p_type: type,
      p_quantity: type === 'ADJUSTMENT' ? delta : qty,
      p_note: note.trim() || null,
    });
    setBusy(false);
    if (error) { toast.error(friendlyError(error)); return; }
    toast.success(`Recorded. ${selected.name} now has ${after} ${selected.unit}.`);
    navigate('/ledger');
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Record movement</h1>
        <p className="text-ink-mute">Each entry is added to the ledger permanently.</p>
      </div>

      <form onSubmit={submit} className="panel space-y-5 p-6">
        <div>
          <label className="label" htmlFor="product">Product</label>
          <select id="product" className="field" required value={productId} onChange={(e) => setProductId(e.target.value)}>
            <option value="">Choose a product</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
          </select>
        </div>

        <fieldset>
          <legend className="label">Movement type</legend>
          <div className="grid grid-cols-3 gap-2">
            {types.map((t) => (
              <label key={t.value} className={`cursor-pointer rounded-md border px-3 py-2 text-sm ${type === t.value ? 'border-pulse bg-pulse-tint' : 'border-paper-line hover:bg-paper'}`}>
                <input type="radio" name="type" className="sr-only" checked={type === t.value} onChange={() => setType(t.value)} />
                <span className="block font-semibold">{t.label}</span>
                <span className="block text-xs text-ink-mute">{t.hint}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {type === 'ADJUSTMENT' && (
          <fieldset>
            <legend className="label">Adjust by</legend>
            <div className="flex gap-4 text-sm">
              <label className="flex items-center gap-2"><input type="radio" checked={direction === 'add'} onChange={() => setDirection('add')} /> Add units</label>
              <label className="flex items-center gap-2"><input type="radio" checked={direction === 'remove'} onChange={() => setDirection('remove')} /> Remove units</label>
            </div>
          </fieldset>
        )}

        <div>
          <label className="label" htmlFor="qty">Quantity</label>
          <input id="qty" type="number" min="1" step="1" required className="field" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </div>

        <div>
          <label className="label" htmlFor="note">{type === 'ADJUSTMENT' ? 'Reason (required)' : 'Note (optional)'}</label>
          <input id="note" className="field" required={type === 'ADJUSTMENT'} placeholder={type === 'OUT' ? 'e.g. Order #1042' : type === 'IN' ? 'e.g. Delivery from supplier' : 'e.g. Recount found 3 damaged'} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        {selected && qty > 0 && (
          <p className={`rounded-md px-3 py-2 text-sm ${after < 0 ? 'bg-brick-tint text-brick' : 'bg-paper text-ink-soft'}`}>
            {selected.current_quantity} → <strong>{after}</strong> {selected.unit}
            {after < 0 && ` · Not enough stock: ${selected.current_quantity} in stock, ${Math.abs(delta)} requested`}
          </p>
        )}

        <button className="btn-primary w-full" disabled={busy || !productId || qty < 1 || (after !== null && after < 0)}>
          {busy ? 'Recording…' : 'Record movement'}
        </button>
      </form>
    </div>
  );
}
