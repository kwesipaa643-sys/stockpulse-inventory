import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient.js';
import { fmtDateTime, friendlyError, signed } from '../lib/format.js';
import { useRealtimeRefetch } from '../hooks/useRealtimeRefetch.js';
import LiveIndicator from '../components/LiveIndicator.jsx';

const PAGE = 25;
const typeLabel = { IN: 'Stock in', OUT: 'Stock out', ADJUSTMENT: 'Adjustment' };

export default function Ledger() {
  const [rows, setRows] = useState([]);
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState({ product: '', type: '', from: '', to: '' });
  const [limit, setLimit] = useState(PAGE);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    let q = supabase
      .from('stock_ledger')
      .select('id, movement_type, quantity_change, balance_after, note, created_at, products(name, sku, unit), profiles(full_name)')
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(limit + 1);
    if (filters.product) q = q.eq('product_id', filters.product);
    if (filters.type) q = q.eq('movement_type', filters.type);
    if (filters.from) q = q.gte('created_at', new Date(filters.from).toISOString());
    if (filters.to) q = q.lt('created_at', new Date(new Date(filters.to).getTime() + 86400000).toISOString());

    const { data, error } = await q;
    if (error) setError(friendlyError(error));
    else { setError(''); setRows(data.slice(0, limit)); setHasMore(data.length > limit); }
    setLoading(false);
  }, [filters, limit]);

  useEffect(() => { load(); }, [load]);
  useRealtimeRefetch(['stock_ledger'], load);
  useEffect(() => {
    supabase.from('products').select('id, name').order('name').then(({ data }) => setProducts(data ?? []));
  }, []);

  const set = (k) => (e) => { setFilters({ ...filters, [k]: e.target.value }); setLimit(PAGE); };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold">Stock ledger</h1>
          <p className="text-ink-mute">A permanent record. Entries can't be edited or deleted.</p>
        </div>
        <LiveIndicator />
      </div>

      <div className="flex flex-wrap gap-3">
        <select className="field max-w-[220px]" value={filters.product} onChange={set('product')} aria-label="Filter by product">
          <option value="">All products</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select className="field max-w-[160px]" value={filters.type} onChange={set('type')} aria-label="Filter by type">
          <option value="">All types</option>
          {Object.entries(typeLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm text-ink-soft">From
          <input type="date" className="field" value={filters.from} onChange={set('from')} />
        </label>
        <label className="flex items-center gap-2 text-sm text-ink-soft">To
          <input type="date" className="field" value={filters.to} onChange={set('to')} />
        </label>
      </div>

      {error && <p className="rounded-md bg-brick-tint px-3 py-2 text-sm text-brick" role="alert">{error}</p>}

      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <thead className="border-b border-paper-line">
            <tr>
              <th className="th">When</th>
              <th className="th">Product</th>
              <th className="th">Type</th>
              <th className="th text-right">Change</th>
              <th className="th text-right">Balance</th>
              <th className="th">By</th>
              <th className="th">Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-line">
            {loading ? (
              <tr><td className="td text-ink-mute" colSpan={7}>Loading ledger…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="td py-10 text-center text-ink-mute" colSpan={7}>No movements match. Record one to see it here.</td></tr>
            ) : rows.map((r) => (
              <tr key={r.id}>
                <td className="td whitespace-nowrap text-ink-soft">{fmtDateTime(r.created_at)}</td>
                <td className="td"><p className="font-medium">{r.products?.name}</p><p className="text-ink-mute">{r.products?.sku}</p></td>
                <td className="td">{typeLabel[r.movement_type]}</td>
                <td className={`td text-right font-display text-lg font-bold ${r.quantity_change > 0 ? 'text-moss' : 'text-brick'}`}>{signed(r.quantity_change)}</td>
                <td className="td text-right font-display text-lg font-bold">{r.balance_after}</td>
                <td className="td text-ink-soft">{r.profiles?.full_name || '–'}</td>
                <td className="td max-w-[220px] truncate text-ink-soft" title={r.note ?? ''}>{r.note || '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {hasMore && (
        <div className="text-center">
          <button className="btn-quiet" onClick={() => setLimit(limit + PAGE)}>Load more</button>
        </div>
      )}
    </div>
  );
}
