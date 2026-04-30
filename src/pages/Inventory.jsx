import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Inventory({ user }) {
  const [parts, setParts] = useState([]);
  const [search, setSearch] = useState('');
  const [lowOnly, setLowOnly] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    sku: '',
    name: '',
    category: '',
    unitCost: '',
    unitPrice: '',
    quantityOnHand: 0,
    reorderThreshold: 0,
  });
  const [error, setError] = useState(null);

  async function load() {
    try {
      const params = {};
      if (search) params.search = search;
      if (lowOnly) params.lowStock = true;
      const res = await api.inventory.list(params);
      setParts(res.parts);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); }, [lowOnly]);

  async function create(e) {
    e.preventDefault();
    setError(null);
    try {
      const body = {
        ...form,
        unitCost: parseFloat(form.unitCost),
        unitPrice: parseFloat(form.unitPrice),
        quantityOnHand: parseInt(form.quantityOnHand, 10) || 0,
        reorderThreshold: parseInt(form.reorderThreshold, 10) || 0,
      };
      await api.inventory.create(body);
      setShowNew(false);
      setForm({ sku: '', name: '', category: '', unitCost: '', unitPrice: '', quantityOnHand: 0, reorderThreshold: 0 });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Inventory</h1>
        {user.role === 'admin' && (
          <button
            onClick={() => setShowNew((v) => !v)}
            className="bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded text-sm"
          >
            {showNew ? 'Cancel' : 'New part'}
          </button>
        )}
      </div>

      {showNew && (
        <form onSubmit={create} className="bg-slate-900 border border-slate-800 p-4 rounded-lg grid grid-cols-3 gap-2">
          <input required placeholder="SKU" className="p-2 rounded bg-slate-800 border border-slate-700" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
          <input required placeholder="Name" className="p-2 rounded bg-slate-800 border border-slate-700 col-span-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input placeholder="Category" className="p-2 rounded bg-slate-800 border border-slate-700" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <input required type="number" step="0.01" placeholder="Unit cost" className="p-2 rounded bg-slate-800 border border-slate-700" value={form.unitCost} onChange={(e) => setForm({ ...form, unitCost: e.target.value })} />
          <input required type="number" step="0.01" placeholder="Unit price" className="p-2 rounded bg-slate-800 border border-slate-700" value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: e.target.value })} />
          <input type="number" placeholder="On hand" className="p-2 rounded bg-slate-800 border border-slate-700" value={form.quantityOnHand} onChange={(e) => setForm({ ...form, quantityOnHand: e.target.value })} />
          <input type="number" placeholder="Reorder at" className="p-2 rounded bg-slate-800 border border-slate-700" value={form.reorderThreshold} onChange={(e) => setForm({ ...form, reorderThreshold: e.target.value })} />
          <button className="p-2 bg-blue-600 hover:bg-blue-500 rounded font-semibold">Create</button>
          {error && <div className="text-red-400 text-sm col-span-3">{error}</div>}
        </form>
      )}

      <div className="flex gap-2">
        <input
          placeholder="Search SKU or name"
          className="flex-1 p-2 rounded bg-slate-800 border border-slate-700"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load()}
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} />
          Low stock only
        </label>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-800/50 text-slate-400 text-left">
            <tr>
              <th className="p-2">SKU</th>
              <th className="p-2">Name</th>
              <th className="p-2">Category</th>
              <th className="p-2 text-right">On hand</th>
              <th className="p-2 text-right">Reorder at</th>
              <th className="p-2 text-right">Price</th>
            </tr>
          </thead>
          <tbody>
            {parts.map((p) => {
              const low = p.quantityOnHand <= p.reorderThreshold;
              return (
                <tr key={p._id} className={`border-t border-slate-800 ${low ? 'bg-amber-900/20' : ''}`}>
                  <td className="p-2 font-mono">
                    <Link to={`/inventory/${p._id}`} className="text-blue-400 hover:underline">
                      {p.sku}
                    </Link>
                  </td>
                  <td className="p-2">{p.name}</td>
                  <td className="p-2 text-slate-400">{p.category}</td>
                  <td className="p-2 text-right">{p.quantityOnHand}</td>
                  <td className="p-2 text-right">{p.reorderThreshold}</td>
                  <td className="p-2 text-right">${p.unitPrice.toFixed(2)}</td>
                </tr>
              );
            })}
            {parts.length === 0 && (
              <tr>
                <td colSpan={6} className="p-4 text-center text-slate-500">
                  No parts match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
