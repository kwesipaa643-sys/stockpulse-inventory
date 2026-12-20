import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { useRealtimeRefetch } from '../hooks/useRealtimeRefetch.js';
import { friendlyError, stockStatus } from '../lib/format.js';
import StatusBadge from '../components/StatusBadge.jsx';
import LiveIndicator from '../components/LiveIndicator.jsx';
import Modal from '../components/Modal.jsx';

const emptyForm = { sku: '', name: '', category_id: '', newCategory: '', unit: 'pcs', reorder_level: 0, opening: '' };

function ProductForm({ product, categories, onClose, onSaved }) {
  const toast = useToast();
  const editing = Boolean(product);
  const [form, setForm] = useState(
    editing
      ? { ...emptyForm, sku: product.sku, name: product.name, category_id: product.category_id ?? '', unit: product.unit, reorder_level: product.reorder_level }
      : emptyForm
  );
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const sku = form.sku.trim();
    const name = form.name.trim();
    const unit = form.unit.trim();
    const reorderLevel = form.reorder_level === '' ? 0 : Number(form.reorder_level);

    if (!sku || !name || !unit) {
      toast.error('SKU, product name, and unit are required.');
      return;
    }
    if (form.category_id === '__new__' && !form.newCategory.trim()) {
      toast.error('Enter a category name.');
      return;
    }
    if (!Number.isInteger(reorderLevel) || reorderLevel < 0) {
      toast.error('Reorder level must be a non-negative whole number.');
      return;
    }

    setBusy(true);

    let categoryId = form.category_id || null;
    if (form.category_id === '__new__') {
      const { data, error } = await supabase.from('categories').insert({ name: form.newCategory.trim() }).select().single();
      if (error) { toast.error(friendlyError(error)); setBusy(false); return; }
      categoryId = data.id;
    }

    const payload = {
      sku,
      name,
      category_id: categoryId,
      unit,
      reorder_level: reorderLevel,
    };

    if (editing) {
      const { error } = await supabase.from('products').update(payload).eq('id', product.id);
      if (error) { toast.error(friendlyError(error)); setBusy(false); return; }
      toast.success('Product updated.');
    } else {
      const { data, error } = await supabase.from('products').insert(payload).select().single();
      if (error) { toast.error(friendlyError(error)); setBusy(false); return; }
      const opening = Number(form.opening);
      if (opening > 0) {
        const { error: mErr } = await supabase.rpc('record_stock_movement', {
          p_product_id: data.id, p_type: 'IN', p_quantity: opening, p_note: 'Opening stock',
        });
        if (mErr) toast.error(`Product added, but opening stock failed: ${friendlyError(mErr)}`);
      }
      toast.success('Product added.');
    }
    setBusy(false);
    onSaved();
  }

  return (
    <Modal title={editing ? 'Edit product' : 'Add product'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="sku">SKU</label>
            <input id="sku" className="field" required value={form.sku} onChange={set('sku')} />
          </div>
          <div>
            <label className="label" htmlFor="unit">Unit</label>
            <input id="unit" className="field" required value={form.unit} onChange={set('unit')} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="pname">Name</label>
          <input id="pname" className="field" required value={form.name} onChange={set('name')} />
        </div>
        <div>
          <label className="label" htmlFor="cat">Category</label>
          <select id="cat" className="field" value={form.category_id} onChange={set('category_id')}>
            <option value="">No category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            <option value="__new__">Add a new category…</option>
          </select>
          {form.category_id === '__new__' && (
            <input className="field mt-2" required placeholder="New category name" value={form.newCategory} onChange={set('newCategory')} />
          )}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="reorder">Reorder level</label>
            <input id="reorder" type="number" min="0" step="1" className="field" value={form.reorder_level} onChange={set('reorder_level')} />
          </div>
          {!editing && (
            <div>
              <label className="label" htmlFor="opening">Opening stock</label>
              <input id="opening" type="number" min="0" className="field" placeholder="0" value={form.opening} onChange={set('opening')} />
            </div>
          )}
        </div>
        {editing && (
          <p className="text-sm text-ink-mute">
            Quantity comes from the ledger. To change it, <Link className="underline" to={`/movements/new?product=${product.id}`}>record a movement</Link>.
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-quiet" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Products() {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [editing, setEditing] = useState(null); // null | 'new' | product

  const load = useCallback(async () => {
    const [p, c] = await Promise.all([
      supabase.from('products').select('*, categories(name)').order('name'),
      supabase.from('categories').select('*').order('name'),
    ]);
    if (p.error) toast.error(friendlyError(p.error));
    setProducts(p.data ?? []);
    setCategories(c.data ?? []);
    setLoading(false);
  }, [toast]);

  useEffect(() => { load(); }, [load]);
  useRealtimeRefetch(['products'], load);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) =>
      (showArchived || p.is_active) &&
      (!categoryFilter || p.category_id === categoryFilter) &&
      (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
    );
  }, [products, search, categoryFilter, showArchived]);

  async function toggleArchive(p) {
    if (!isAdmin) return;
    const { error } = await supabase.from('products').update({ is_active: !p.is_active }).eq('id', p.id);
    if (error) toast.error(friendlyError(error));
    else {
      toast.success(p.is_active ? `${p.name} archived.` : `${p.name} restored.`);
      await load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Products</h1>
          <p className="text-ink-mute">{rows.length} shown</p>
        </div>
        <div className="flex items-center gap-4">
          <LiveIndicator />
          {isAdmin && <button className="btn-primary" onClick={() => setEditing('new')}>Add product</button>}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <input className="field max-w-xs" type="search" placeholder="Search name or SKU" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search products" />
        <select className="field max-w-[200px]" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
          Show archived
        </label>
      </div>

      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead className="border-b border-paper-line">
            <tr>
              <th className="th">Product</th>
              <th className="th">Category</th>
              <th className="th text-right">In stock</th>
              <th className="th">Status</th>
              <th className="th"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-line">
            {loading ? (
              <tr><td className="td text-ink-mute" colSpan={5}>Loading products…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="td py-10 text-center text-ink-mute" colSpan={5}>
                {products.length === 0 ? (isAdmin ? 'No products yet. Add your first product.' : 'No products yet. Ask an administrator to add some.') : 'No products match your filters.'}
              </td></tr>
            ) : rows.map((p) => (
              <tr key={p.id} className={p.is_active ? '' : 'opacity-60'}>
                <td className="td">
                  <p className="font-medium">{p.name}</p>
                  <p className="text-ink-mute">{p.sku}</p>
                </td>
                <td className="td text-ink-soft">{p.categories?.name ?? '–'}</td>
                <td className="td text-right font-display text-lg font-bold">
                  {p.current_quantity} <span className="font-sans text-sm font-normal text-ink-mute">{p.unit}</span>
                </td>
                <td className="td"><StatusBadge status={p.is_active ? stockStatus(p) : 'archived'} /></td>
                <td className="td">
                  <div className="flex justify-end gap-2">
                    {p.is_active && <Link to={`/movements/new?product=${p.id}`} className="btn-quiet px-3 py-1.5">Record</Link>}
                    {isAdmin && <button className="btn-quiet px-3 py-1.5" onClick={() => setEditing(p)}>Edit</button>}
                    {isAdmin && (
                      <button className={p.is_active ? 'btn-danger px-3 py-1.5' : 'btn-quiet px-3 py-1.5'} onClick={() => toggleArchive(p)}>
                        {p.is_active ? 'Archive' : 'Restore'}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <ProductForm
          product={editing === 'new' ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }}
        />
      )}
    </div>
  );
}
