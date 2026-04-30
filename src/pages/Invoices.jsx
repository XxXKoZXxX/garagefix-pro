import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const STATUS_COLORS = {
  draft: 'bg-slate-600',
  sent: 'bg-amber-600',
  paid: 'bg-emerald-600',
  void: 'bg-red-600',
};

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [status, setStatus] = useState('');
  const [error, setError] = useState(null);

  async function load() {
    try {
      const res = await api.invoices.list(status ? { status } : {});
      setInvoices(res.invoices);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); }, [status]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Invoices</h1>

      <div className="flex gap-2 text-sm">
        {['', 'draft', 'sent', 'paid', 'void'].map((s) => (
          <button
            key={s || 'all'}
            onClick={() => setStatus(s)}
            className={`px-3 py-1 rounded ${status === s ? 'bg-blue-600' : 'bg-slate-800 hover:bg-slate-700'}`}
          >
            {s || 'all'}
          </button>
        ))}
      </div>

      {error && <div className="text-red-400">{error}</div>}

      <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-800/50 text-slate-400 text-left">
            <tr>
              <th className="p-2">Invoice #</th>
              <th className="p-2">Customer</th>
              <th className="p-2">Door / address</th>
              <th className="p-2">Status</th>
              <th className="p-2 text-right">Total</th>
              <th className="p-2">Issued</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((i) => (
              <tr key={i._id} className="border-t border-slate-800">
                <td className="p-2 font-mono">
                  <Link to={`/invoices/${i._id}`} className="text-blue-400 hover:underline">
                    {i.invoiceNumber}
                  </Link>
                </td>
                <td className="p-2">{i.customer?.name}</td>
                <td className="p-2 text-xs">
                  <div>{i.door?.serviceAddress || '—'}</div>
                  {i.door?.doorType && <div className="text-slate-500">{i.door.doorType}</div>}
                </td>
                <td className="p-2">
                  <span className={`px-2 py-0.5 rounded text-xs ${STATUS_COLORS[i.status]}`}>
                    {i.status}
                  </span>
                </td>
                <td className="p-2 text-right">${i.total.toFixed(2)}</td>
                <td className="p-2">{new Date(i.issuedAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {invoices.length === 0 && (
              <tr>
                <td colSpan={6} className="p-4 text-center text-slate-500">
                  No invoices.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
