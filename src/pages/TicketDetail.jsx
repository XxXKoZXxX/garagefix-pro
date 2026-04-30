import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';

const STATUSES = ['open', 'in_progress', 'awaiting_parts', 'completed', 'cancelled'];

function money(n) {
  return `$${(n || 0).toFixed(2)}`;
}

export default function TicketDetail({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState(null);

  // Add-part state
  const [partQuery, setPartQuery] = useState('');
  const [partResults, setPartResults] = useState([]);
  const [partQty, setPartQty] = useState(1);

  // Add-labor state
  const [laborDesc, setLaborDesc] = useState('');
  const [laborHours, setLaborHours] = useState('');
  const [laborRate, setLaborRate] = useState('120');

  // Invoice state
  const [taxRate, setTaxRate] = useState('0.0825');

  async function load() {
    try {
      const res = await api.tickets.get(id);
      setTicket(res.ticket);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    if (partQuery.length < 2) return setPartResults([]);
    api.inventory
      .list({ search: partQuery, limit: 10 })
      .then((r) => setPartResults(r.parts))
      .catch(() => {});
  }, [partQuery]);

  const locked = ticket && ['invoiced', 'cancelled'].includes(ticket.status);

  async function setStatus(status) {
    try {
      const res = await api.tickets.update(id, { status });
      setTicket(res.ticket);
    } catch (e) {
      setError(e.message);
    }
  }

  async function addPart(part) {
    try {
      const res = await api.tickets.addPart(id, { part: part._id, quantity: partQty });
      setTicket(res.ticket);
      setPartQuery('');
      setPartResults([]);
      setPartQty(1);
    } catch (e) {
      setError(e.message);
    }
  }

  async function removePart(lineId) {
    try {
      const res = await api.tickets.removePart(id, lineId);
      setTicket(res.ticket);
    } catch (e) {
      setError(e.message);
    }
  }

  async function addLabor(e) {
    e.preventDefault();
    try {
      const res = await api.tickets.addLabor(id, {
        description: laborDesc,
        hours: parseFloat(laborHours),
        rate: parseFloat(laborRate),
      });
      setTicket(res.ticket);
      setLaborDesc('');
      setLaborHours('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeLabor(lineId) {
    try {
      const res = await api.tickets.removeLabor(id, lineId);
      setTicket(res.ticket);
    } catch (e) {
      setError(e.message);
    }
  }

  async function generateInvoice() {
    try {
      const res = await api.invoices.create({
        ticket: id,
        taxRate: parseFloat(taxRate) || 0,
      });
      navigate(`/invoices/${res.invoice._id}`);
    } catch (e) {
      setError(e.message);
    }
  }

  if (error) return <div className="text-red-400">{error}</div>;
  if (!ticket) return <div>Loading…</div>;

  const partsTotal = ticket.parts.reduce((s, p) => s + p.quantity * p.unitPrice, 0);
  const laborTotal = ticket.labor.reduce((s, l) => s + l.hours * l.rate, 0);
  const subtotal = partsTotal + laborTotal;

  return (
    <div className="space-y-6">
      <Link to="/tickets" className="text-sm text-slate-400 hover:text-slate-200">← Tickets</Link>

      <header className="flex items-start justify-between gap-4">
        <div>
          <div className="font-mono text-slate-400">{ticket.ticketNumber}</div>
          <h1 className="text-2xl font-semibold">{ticket.complaint}</h1>
          <div className="text-slate-400 text-sm mt-1">
            {ticket.customer?.name} · {ticket.door?.serviceAddress}
            {ticket.door?.label ? ` · ${ticket.door.label}` : ''}
          </div>
          <div className="text-slate-500 text-xs">
            {ticket.door?.doorType}
            {ticket.door?.manufacturer ? ` · ${ticket.door.manufacturer}` : ''}
            {ticket.door?.model ? ` ${ticket.door.model}` : ''}
            {ticket.arrivalWindow ? ` · arrival ${ticket.arrivalWindow}` : ''}
          </div>
          {ticket.priority && ticket.priority !== 'standard' && (
            <span className={`inline-block mt-1 px-2 py-0.5 rounded text-xs ${
              ticket.priority === 'emergency' ? 'bg-red-600' : 'bg-slate-700'
            }`}>
              {ticket.priority.toUpperCase()}
            </span>
          )}
        </div>
        <div className="text-right space-y-1">
          <div className="text-xs text-slate-400">Status</div>
          <select
            disabled={locked}
            className="bg-slate-800 border border-slate-700 p-1 rounded text-sm"
            value={ticket.status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
            {ticket.status === 'invoiced' && <option value="invoiced">invoiced</option>}
          </select>
        </div>
      </header>

      {error && <div className="text-red-400">{error}</div>}

      {/* Parts */}
      <section>
        <h2 className="text-lg font-semibold mb-2">Parts ({ticket.parts.length})</h2>
        {!locked && (
          <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg mb-3 space-y-2">
            <div className="flex gap-2">
              <input
                placeholder="Search parts by SKU or name…"
                className="flex-1 p-2 rounded bg-slate-800 border border-slate-700"
                value={partQuery}
                onChange={(e) => setPartQuery(e.target.value)}
              />
              <input
                type="number"
                min={1}
                className="w-20 p-2 rounded bg-slate-800 border border-slate-700"
                value={partQty}
                onChange={(e) => setPartQty(parseInt(e.target.value, 10) || 1)}
              />
            </div>
            {partResults.length > 0 && (
              <div className="max-h-48 overflow-auto border border-slate-800 rounded">
                {partResults.map((p) => (
                  <button
                    key={p._id}
                    onClick={() => addPart(p)}
                    className="w-full text-left p-2 hover:bg-slate-800 border-b border-slate-800 text-sm"
                  >
                    <span className="font-mono text-blue-400">{p.sku}</span> · {p.name} ·{' '}
                    <span className="text-slate-400">{money(p.unitPrice)} · {p.quantityOnHand} on hand</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-800/50 text-slate-400 text-left">
              <tr>
                <th className="p-2">SKU</th>
                <th className="p-2">Name</th>
                <th className="p-2 text-right">Qty</th>
                <th className="p-2 text-right">Unit</th>
                <th className="p-2 text-right">Total</th>
                {!locked && <th className="p-2"></th>}
              </tr>
            </thead>
            <tbody>
              {ticket.parts.map((p) => (
                <tr key={p._id} className="border-t border-slate-800">
                  <td className="p-2 font-mono">{p.sku}</td>
                  <td className="p-2">{p.name}</td>
                  <td className="p-2 text-right">{p.quantity}</td>
                  <td className="p-2 text-right">{money(p.unitPrice)}</td>
                  <td className="p-2 text-right">{money(p.quantity * p.unitPrice)}</td>
                  {!locked && (
                    <td className="p-2 text-right">
                      <button
                        className="text-xs text-red-400 hover:text-red-300"
                        onClick={() => removePart(p._id)}
                      >
                        remove
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-800 bg-slate-800/30">
                <td colSpan={4} className="p-2 text-right text-slate-400">Parts total</td>
                <td className="p-2 text-right font-semibold">{money(partsTotal)}</td>
                {!locked && <td />}
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Labor */}
      <section>
        <h2 className="text-lg font-semibold mb-2">Labor ({ticket.labor.length})</h2>
        {!locked && (
          <form onSubmit={addLabor} className="bg-slate-900 border border-slate-800 p-3 rounded-lg mb-3 grid grid-cols-4 gap-2">
            <input required placeholder="Description" className="p-2 rounded bg-slate-800 border border-slate-700 col-span-2" value={laborDesc} onChange={(e) => setLaborDesc(e.target.value)} />
            <input required type="number" step="0.25" min={0} placeholder="Hours" className="p-2 rounded bg-slate-800 border border-slate-700" value={laborHours} onChange={(e) => setLaborHours(e.target.value)} />
            <input required type="number" step="0.01" min={0} placeholder="Rate" className="p-2 rounded bg-slate-800 border border-slate-700" value={laborRate} onChange={(e) => setLaborRate(e.target.value)} />
            <button className="col-span-4 bg-blue-600 hover:bg-blue-500 p-2 rounded font-semibold">Add labor</button>
          </form>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-800/50 text-slate-400 text-left">
              <tr>
                <th className="p-2">Description</th>
                <th className="p-2 text-right">Hours</th>
                <th className="p-2 text-right">Rate</th>
                <th className="p-2 text-right">Total</th>
                {!locked && <th className="p-2"></th>}
              </tr>
            </thead>
            <tbody>
              {ticket.labor.map((l) => (
                <tr key={l._id} className="border-t border-slate-800">
                  <td className="p-2">{l.description}</td>
                  <td className="p-2 text-right">{l.hours}</td>
                  <td className="p-2 text-right">{money(l.rate)}</td>
                  <td className="p-2 text-right">{money(l.hours * l.rate)}</td>
                  {!locked && (
                    <td className="p-2 text-right">
                      <button className="text-xs text-red-400 hover:text-red-300" onClick={() => removeLabor(l._id)}>
                        remove
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-800 bg-slate-800/30">
                <td colSpan={3} className="p-2 text-right text-slate-400">Labor total</td>
                <td className="p-2 text-right font-semibold">{money(laborTotal)}</td>
                {!locked && <td />}
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
        <div className="flex justify-between text-lg">
          <span>Subtotal</span>
          <span className="font-semibold">{money(subtotal)}</span>
        </div>
        {ticket.status === 'completed' && (
          <div className="mt-4 flex items-end gap-2">
            <label className="flex-1">
              <span className="text-xs text-slate-400">Tax rate (e.g. 0.0825)</span>
              <input
                type="number"
                step="0.0001"
                min={0}
                max={1}
                className="mt-1 w-full p-2 rounded bg-slate-800 border border-slate-700"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
              />
            </label>
            <button
              onClick={generateInvoice}
              className="bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded font-semibold"
            >
              Generate invoice
            </button>
          </div>
        )}
        {ticket.status !== 'completed' && ticket.status !== 'invoiced' && (
          <div className="mt-2 text-sm text-slate-500">
            Mark ticket completed to generate an invoice.
          </div>
        )}
      </section>
    </div>
  );
}
