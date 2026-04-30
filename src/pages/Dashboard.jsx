import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

function Stat({ label, value, hint }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
      <div className="text-xs uppercase tracking-wide text-slate-400">{label}</div>
      <div className="text-3xl font-semibold mt-1">{value}</div>
      {hint && <div className="text-xs text-slate-500 mt-1">{hint}</div>}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.dashboard().then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="text-red-400">{error}</div>;
  if (!data) return <div>Loading…</div>;

  const money = (n) => `$${(n || 0).toFixed(2)}`;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Open tickets" value={data.tickets.open} />
        <Stat label="In progress" value={data.tickets.inProgress} />
        <Stat label="Completed today" value={data.tickets.completedToday} />
        <Stat label="Revenue MTD" value={money(data.revenue.monthToDate)} />
      </div>

      <section>
        <h2 className="text-lg font-semibold mb-2">Low stock</h2>
        {data.inventory.lowStock.length === 0 ? (
          <div className="text-slate-500 text-sm">All stock above reorder thresholds.</div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-800/50 text-slate-400 text-left">
                <tr>
                  <th className="p-2">SKU</th>
                  <th className="p-2">Name</th>
                  <th className="p-2 text-right">On hand</th>
                  <th className="p-2 text-right">Reorder at</th>
                </tr>
              </thead>
              <tbody>
                {data.inventory.lowStock.map((p) => (
                  <tr key={p._id} className="border-t border-slate-800">
                    <td className="p-2">
                      <Link to={`/inventory/${p._id}`} className="text-blue-400 hover:underline">
                        {p.sku}
                      </Link>
                    </td>
                    <td className="p-2">{p.name}</td>
                    <td className="p-2 text-right">{p.quantityOnHand}</td>
                    <td className="p-2 text-right">{p.reorderThreshold}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-2">
          Outstanding AR — {money(data.ar.outstandingTotal)}
        </h2>
        {data.ar.outstanding.length === 0 ? (
          <div className="text-slate-500 text-sm">No open invoices.</div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-800/50 text-slate-400 text-left">
                <tr>
                  <th className="p-2">Invoice</th>
                  <th className="p-2">Issued</th>
                  <th className="p-2">Due</th>
                  <th className="p-2 text-right">Balance</th>
                </tr>
              </thead>
              <tbody>
                {data.ar.outstanding.map((i) => (
                  <tr key={i._id} className="border-t border-slate-800">
                    <td className="p-2">
                      <Link to={`/invoices/${i._id}`} className="text-blue-400 hover:underline">
                        {i.invoiceNumber}
                      </Link>
                    </td>
                    <td className="p-2">{new Date(i.issuedAt).toLocaleDateString()}</td>
                    <td className="p-2">
                      {i.dueAt ? new Date(i.dueAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="p-2 text-right">{money(i.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
