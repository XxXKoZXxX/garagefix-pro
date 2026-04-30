import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';

function money(n) {
  return `$${(n || 0).toFixed(2)}`;
}

export default function InvoiceDetail({ user }) {
  const { id } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState(null);

  const [payMethod, setPayMethod] = useState('card');
  const [payAmount, setPayAmount] = useState('');
  const [payRef, setPayRef] = useState('');

  async function load() {
    try {
      const res = await api.invoices.get(id);
      setInvoice(res.invoice);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); }, [id]);

  async function submitPayment(e) {
    e.preventDefault();
    setError(null);
    try {
      await api.invoices.pay(id, {
        method: payMethod,
        amount: parseFloat(payAmount),
        reference: payRef,
      });
      setPayAmount('');
      setPayRef('');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (error && !invoice) return <div className="text-red-400">{error}</div>;
  if (!invoice) return <div>Loading…</div>;

  const amountPaid = invoice.payments.reduce((s, p) => s + p.amount, 0);
  const balance = Math.max(0, invoice.total - amountPaid);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center no-print">
        <Link to="/invoices" className="text-sm text-slate-400 hover:text-slate-200">← Invoices</Link>
        <button
          onClick={() => window.print()}
          className="text-sm bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded"
        >
          Print
        </button>
      </div>

      <header className="flex justify-between items-start">
        <div>
          <div className="font-mono text-slate-400">{invoice.invoiceNumber}</div>
          <h1 className="text-2xl font-semibold">
            Invoice — {invoice.customer?.name}
          </h1>
          <div className="text-sm text-slate-400">
            {invoice.door?.serviceAddress || '—'}
            {invoice.door?.doorType ? ` · ${invoice.door.doorType}` : ''}
            {' '}· Issued {new Date(invoice.issuedAt).toLocaleDateString()}
          </div>
        </div>
        <div className="text-right">
          <div className={`inline-block px-3 py-1 rounded text-sm ${
            invoice.status === 'paid' ? 'bg-emerald-600' :
            invoice.status === 'void' ? 'bg-red-600' :
            'bg-amber-600'
          }`}>
            {invoice.status.toUpperCase()}
          </div>
        </div>
      </header>

      <section className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-800/50 text-slate-400 text-left">
            <tr>
              <th className="p-2">Description</th>
              <th className="p-2 text-right">Qty</th>
              <th className="p-2 text-right">Unit</th>
              <th className="p-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lines.map((l, idx) => (
              <tr key={idx} className="border-t border-slate-800">
                <td className="p-2">
                  <div>{l.description}</div>
                  {l.sku && <div className="text-xs text-slate-500 font-mono">{l.sku}</div>}
                </td>
                <td className="p-2 text-right">{l.quantity}</td>
                <td className="p-2 text-right">{money(l.unitPrice)}</td>
                <td className="p-2 text-right">{money(l.quantity * l.unitPrice)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-800/30 text-sm">
            <tr className="border-t border-slate-800">
              <td colSpan={3} className="p-2 text-right text-slate-400">Subtotal</td>
              <td className="p-2 text-right">{money(invoice.subtotal)}</td>
            </tr>
            <tr>
              <td colSpan={3} className="p-2 text-right text-slate-400">
                Tax ({(invoice.taxRate * 100).toFixed(2)}%)
              </td>
              <td className="p-2 text-right">{money(invoice.taxAmount)}</td>
            </tr>
            <tr className="border-t border-slate-700">
              <td colSpan={3} className="p-2 text-right font-semibold text-lg">Total</td>
              <td className="p-2 text-right font-semibold text-lg">{money(invoice.total)}</td>
            </tr>
            <tr>
              <td colSpan={3} className="p-2 text-right text-slate-400">Paid</td>
              <td className="p-2 text-right">{money(amountPaid)}</td>
            </tr>
            <tr className="border-t border-slate-700">
              <td colSpan={3} className="p-2 text-right font-semibold">Balance due</td>
              <td className="p-2 text-right font-semibold">{money(balance)}</td>
            </tr>
          </tfoot>
        </table>
      </section>

      {invoice.payments.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-2">Payments</h2>
          <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-800/50 text-slate-400 text-left">
                <tr>
                  <th className="p-2">Date</th>
                  <th className="p-2">Method</th>
                  <th className="p-2">Reference</th>
                  <th className="p-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.payments.map((p) => (
                  <tr key={p._id} className="border-t border-slate-800">
                    <td className="p-2">{new Date(p.receivedAt).toLocaleString()}</td>
                    <td className="p-2">{p.method}</td>
                    <td className="p-2 text-slate-400">{p.reference || '—'}</td>
                    <td className="p-2 text-right">{money(p.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {invoice.status !== 'paid' && invoice.status !== 'void' && (
        <section className="bg-slate-900 border border-slate-800 p-4 rounded-lg no-print">
          <h2 className="text-lg font-semibold mb-2">Record payment</h2>
          <form onSubmit={submitPayment} className="grid grid-cols-4 gap-2 items-end">
            <label className="block">
              <span className="text-xs text-slate-400">Method</span>
              <select className="mt-1 w-full p-2 rounded bg-slate-800 border border-slate-700" value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
                <option value="card">Card</option>
                <option value="cash">Cash</option>
                <option value="check">Check</option>
                <option value="transfer">Transfer</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Amount</span>
              <input required type="number" step="0.01" min="0.01" className="mt-1 w-full p-2 rounded bg-slate-800 border border-slate-700" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
            </label>
            <label className="block col-span-2">
              <span className="text-xs text-slate-400">Reference (optional)</span>
              <input className="mt-1 w-full p-2 rounded bg-slate-800 border border-slate-700" value={payRef} onChange={(e) => setPayRef(e.target.value)} />
            </label>
            {error && <div className="text-red-400 text-sm col-span-4">{error}</div>}
            <button className="col-span-4 bg-emerald-600 hover:bg-emerald-500 p-2 rounded font-semibold">
              Record payment
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
