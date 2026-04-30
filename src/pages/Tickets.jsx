import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const STATUS_COLORS = {
  open: 'bg-blue-600',
  in_progress: 'bg-amber-600',
  awaiting_parts: 'bg-purple-600',
  completed: 'bg-emerald-600',
  invoiced: 'bg-slate-600',
  cancelled: 'bg-red-600',
};

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [status, setStatus] = useState('');
  const [error, setError] = useState(null);

  async function load() {
    try {
      const params = status ? { status } : {};
      const res = await api.tickets.list(params);
      setTickets(res.tickets);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); }, [status]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Service Tickets</h1>
        <Link
          to="/tickets/new"
          className="bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded text-sm"
        >
          New ticket
        </Link>
      </div>

      <div className="flex gap-2 text-sm">
        {['', 'open', 'in_progress', 'awaiting_parts', 'completed', 'invoiced'].map((s) => (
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
              <th className="p-2">Ticket #</th>
              <th className="p-2">Customer</th>
              <th className="p-2">Door / address</th>
              <th className="p-2">Complaint</th>
              <th className="p-2">Status</th>
              <th className="p-2">Opened</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t._id} className="border-t border-slate-800">
                <td className="p-2 font-mono">
                  <Link to={`/tickets/${t._id}`} className="text-blue-400 hover:underline">
                    {t.ticketNumber}
                  </Link>
                </td>
                <td className="p-2">{t.customer?.name || '—'}</td>
                <td className="p-2">
                  <div>{t.door?.serviceAddress || '—'}</div>
                  <div className="text-xs text-slate-500">
                    {t.door?.doorType}
                    {t.door?.manufacturer ? ` · ${t.door.manufacturer}` : ''}
                  </div>
                </td>
                <td className="p-2 truncate max-w-xs">{t.complaint}</td>
                <td className="p-2">
                  <span className={`px-2 py-0.5 rounded text-xs ${STATUS_COLORS[t.status] || 'bg-slate-700'}`}>
                    {t.status}
                  </span>
                </td>
                <td className="p-2">{new Date(t.openedAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {tickets.length === 0 && (
              <tr>
                <td colSpan={6} className="p-4 text-center text-slate-500">
                  No tickets match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
