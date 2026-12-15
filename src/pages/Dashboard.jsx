import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient.js';
import { fmtTime, signed } from '../lib/format.js';
import { useRealtimeRefetch } from '../hooks/useRealtimeRefetch.js';
import LiveIndicator from '../components/LiveIndicator.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { stockStatus } from '../lib/format.js';

function Stat({ label, value, tone = 'text-ink' }) {
  return (
    <div className="panel p-5">
      <p className="text-sm text-ink-mute">{label}</p>
      <p className={`mt-2 font-display text-4xl font-bold ${tone}`}>{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [low, setLow] = useState([]);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const [s, l, r] = await Promise.all([
      supabase.rpc('get_dashboard_summary'),
      supabase.rpc('get_low_stock_products'),
      supabase
        .from('stock_ledger')
        .select('id, movement_type, quantity_change, balance_after, created_at, products(name, unit), profiles(full_name)')
        .order('created_at', { ascending: false })
        .limit(8),
    ]);
    const err = s.error || l.error || r.error;
    if (err) setError(err.message);
    else setError('');
    if (s.data) setSummary(s.data);
    if (l.data) setLow(l.data);
    if (r.data) setRecent(r.data);
  }, []);

  useEffect(() => { load(); }, [load]);
  useRealtimeRefetch(['products', 'stock_ledger'], load);

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-ink-mute">What's on the shelves right now.</p>
        </div>
        <LiveIndicator />
      </div>

      {error && <p className="rounded-md bg-brick-tint px-3 py-2 text-sm text-brick" role="alert">{error}</p>}

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Summary">
        <Stat label="Active products" value={summary?.total_products ?? '–'} />
        <Stat label="Units in stock" value={summary?.total_units ?? '–'} />
        <Stat label="Running low" value={summary?.low_stock_count ?? '–'} tone="text-amber" />
        <Stat label="Out of stock" value={summary?.out_of_stock ?? '–'} tone="text-brick" />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel" aria-labelledby="low-h">
          <div className="flex items-center justify-between border-b border-paper-line px-5 py-4">
            <h2 id="low-h" className="text-lg font-bold">Needs restocking</h2>
            <Link to="/products" className="text-sm text-pulse-dark underline underline-offset-2">All products</Link>
          </div>
          {low.length === 0 ? (
            <p className="px-5 py-8 text-sm text-ink-mute">Nothing is below its reorder level.</p>
          ) : (
            <ul className="divide-y divide-paper-line">
              {low.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{p.name}</p>
                    <p className="text-sm text-ink-mute">{p.current_quantity} {p.unit} left · reorder at {p.reorder_level}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={stockStatus(p)} />
                    <Link to={`/movements/new?product=${p.id}`} className="btn-quiet px-3 py-1.5">Restock</Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel" aria-labelledby="recent-h">
          <div className="flex items-center justify-between border-b border-paper-line px-5 py-4">
            <h2 id="recent-h" className="text-lg font-bold">Latest movements</h2>
            <Link to="/ledger" className="text-sm text-pulse-dark underline underline-offset-2">Full ledger</Link>
          </div>
          {recent.length === 0 ? (
            <p className="px-5 py-8 text-sm text-ink-mute">No movements yet. Record the first one to start the ledger.</p>
          ) : (
            <ul className="divide-y divide-paper-line">
              {recent.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{m.products?.name}</p>
                    <p className="text-sm text-ink-mute">{m.profiles?.full_name || 'Unknown'} · {fmtTime(m.created_at)}</p>
                  </div>
                  <span className={`font-display text-lg font-bold ${m.quantity_change > 0 ? 'text-moss' : 'text-brick'}`}>
                    {signed(m.quantity_change)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
