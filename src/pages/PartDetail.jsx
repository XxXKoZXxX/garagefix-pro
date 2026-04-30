import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';

const MOVEMENT_LABELS = {
  receive: 'Received',
  consume: 'Consumed',
  adjust: 'Adjusted',
  return: 'Returned',
};

export default function PartDetail({ user }) {
  const { id } = useParams();
  const [part, setPart] = useState(null);
  const [movements, setMovements] = useState([]);
  const [error, setError] = useState(null);

  const [type, setType] = useState('receive');
  const [qty, setQty] = useState(1);
  const [delta, setDelta] = useState('');
  const [reason, setReason] = useState('');

  async function load() {
    try {
      const [p, m] = await Promise.all([api.inventory.get(id), api.inventory.movements(id)]);
      setPart(p.part);
      setMovements(m.movements);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); }, [id]);

  async function submitMovement(e) {
    e.preventDefault();
    setError(null);
    try {
      const body = { type };
      if (type === 'adjust') body.delta = parseInt(delta, 10);
      else body.quantity = parseInt(qty, 10);
      if (reason) body.reason = reason;
      await api.inventory.addMovement(id, body);
      setReason('');
      setQty(1);
      setDelta('');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (error && !part) return <div className="text-red-400">{error}</div>;
  if (!part) return <div>Loading…</div>;

  const canManage = user.role === 'admin' || ['consume', 'return'].includes(type);

  return (
    <div className="space-y-6">
      <Link to="/inventory" className="text-sm text-slate-400 hover:text-slate-200">← Inventory</Link>
      <div>
        <h1 className="text-2xl font-semibold font-mono">{part.sku}</h1>
        <div className="text-slate-300">{part.name}</div>
        <div className="text-sm text-slate-500">{part.category} · {part.supplier || 'no supplier set'}</div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <div className="bg-slate-900 border border-slate-800 p-3 rounded">
          <div className="text-xs text-slate-400">On hand</div>
          <div className="text-2xl font-semibold">{part.quantityOnHand}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-3 rounded">
          <div className="text-xs text-slate-400">Reorder at</div>
          <div className="text-2xl font-semibold">{part.reorderThreshold}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-3 rounded">
          <div className="text-xs text-slate-400">Unit cost</div>
          <div className="text-2xl font-semibold">${part.unitCost.toFixed(2)}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-3 rounded">
          <div className="text-xs text-slate-400">Unit price</div>
          <div className="text-2xl font-semibold">${part.unitPrice.toFixed(2)}</div>
        </div>
      </div>

      <section className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
        <h2 className="text-lg font-semibold mb-2">Record movement</h2>
        <form onSubmit={submitMovement} className="grid grid-cols-4 gap-2 items-end">
          <label className="block">
            <span className="text-xs text-slate-400">Type</span>
            <select className="mt-1 w-full p-2 rounded bg-slate-800 border border-slate-700" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="receive">Receive</option>
              <option value="consume">Consume</option>
              <option value="return">Return</option>
              <option value="adjust">Adjust</option>
            </select>
          </label>
          {type === 'adjust' ? (
            <label className="block">
              <span className="text-xs text-slate-400">Delta (±)</span>
              <input required type="number" className="mt-1 w-full p-2 rounded bg-slate-800 border border-slate-700" value={delta} onChange={(e) => setDelta(e.target.value)} />
            </label>
          ) : (
            <label className="block">
              <span className="text-xs text-slate-400">Quantity</span>
              <input required type="number" min={1} className="mt-1 w-full p-2 rounded bg-slate-800 border border-slate-700" value={qty} onChange={(e) => setQty(e.target.value)} />
            </label>
          )}
          <label className="block col-span-2">
            <span className="text-xs text-slate-400">Reason</span>
            <input className="mt-1 w-full p-2 rounded bg-slate-800 border border-slate-700" value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          {error && <div className="text-red-400 text-sm col-span-4">{error}</div>}
          <button disabled={!canManage} className="col-span-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 p-2 rounded font-semibold">
            Record
          </button>
        </form>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-2">Movement history</h2>
        <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-800/50 text-slate-400 text-left">
              <tr>
                <th className="p-2">When</th>
                <th className="p-2">Type</th>
                <th className="p-2 text-right">Δ</th>
                <th className="p-2">By</th>
                <th className="p-2">Reason</th>
              </tr>
            </thead>
            <tbody>
              {movements.map((m) => (
                <tr key={m._id} className="border-t border-slate-800">
                  <td className="p-2">{new Date(m.createdAt).toLocaleString()}</td>
                  <td className="p-2">{MOVEMENT_LABELS[m.type] || m.type}</td>
                  <td className={`p-2 text-right ${m.quantityDelta < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                    {m.quantityDelta > 0 ? '+' : ''}{m.quantityDelta}
                  </td>
                  <td className="p-2 text-slate-400">{m.performedBy?.name || '—'}</td>
                  <td className="p-2 text-slate-400">{m.reason || '—'}</td>
                </tr>
              ))}
              {movements.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-slate-500">
                    No movements yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
