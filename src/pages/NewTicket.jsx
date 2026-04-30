import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

const PRIORITIES = ['emergency', 'standard', 'scheduled'];

export default function NewTicket() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [customer, setCustomer] = useState(null);
  const [doors, setDoors] = useState([]);
  const [door, setDoor] = useState('');
  const [complaint, setComplaint] = useState('');
  const [priority, setPriority] = useState('standard');
  const [arrivalWindow, setArrivalWindow] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.customers.list(customerSearch).then((r) => setCustomers(r.customers)).catch(() => {});
  }, [customerSearch]);

  async function selectCustomer(c) {
    setCustomer(c);
    const detail = await api.customers.get(c._id);
    setDoors(detail.doors);
    setDoor(detail.doors[0]?._id || '');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const body = {
        customer: customer._id,
        door,
        complaint,
        priority,
      };
      if (arrivalWindow) body.arrivalWindow = arrivalWindow;
      const res = await api.tickets.create(body);
      navigate(`/tickets/${res.ticket._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">New service ticket</h1>

      {!customer ? (
        <>
          <input
            placeholder="Search customer…"
            className="w-full p-2 rounded bg-slate-800 border border-slate-700"
            value={customerSearch}
            onChange={(e) => setCustomerSearch(e.target.value)}
          />
          <div className="bg-slate-900 border border-slate-800 rounded max-h-72 overflow-auto">
            {customers.map((c) => (
              <button
                key={c._id}
                onClick={() => selectCustomer(c)}
                className="w-full text-left p-2 hover:bg-slate-800 border-b border-slate-800"
              >
                <div>{c.name}</div>
                <div className="text-xs text-slate-500">{c.phone || c.email}</div>
              </button>
            ))}
            {customers.length === 0 && (
              <div className="p-3 text-center text-slate-500 text-sm">No customers found.</div>
            )}
          </div>
        </>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3 bg-slate-900 border border-slate-800 p-4 rounded-lg">
          <div>
            <div className="text-xs text-slate-400">Customer</div>
            <div className="flex justify-between items-center">
              <div>{customer.name}</div>
              <button type="button" className="text-xs text-slate-400 hover:text-slate-200" onClick={() => { setCustomer(null); setDoors([]); }}>change</button>
            </div>
          </div>

          <label className="block">
            <span className="text-sm">Door</span>
            <select
              required
              className="mt-1 w-full p-2 rounded bg-slate-800 border border-slate-700"
              value={door}
              onChange={(e) => setDoor(e.target.value)}
            >
              {doors.length === 0 && <option value="">No doors — add one on the customer page</option>}
              {doors.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.serviceAddress}
                  {d.label ? ` — ${d.label}` : ''}
                  {' '}({d.doorType}{d.manufacturer ? `, ${d.manufacturer}` : ''})
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-sm">Priority</span>
              <select
                className="mt-1 w-full p-2 rounded bg-slate-800 border border-slate-700"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-sm">Arrival window (optional)</span>
              <input
                placeholder="e.g. Tue 8am-12pm"
                className="mt-1 w-full p-2 rounded bg-slate-800 border border-slate-700"
                value={arrivalWindow}
                onChange={(e) => setArrivalWindow(e.target.value)}
              />
            </label>
          </div>

          <label className="block">
            <span className="text-sm">Complaint / symptom</span>
            <textarea
              required
              rows={4}
              placeholder="e.g. Door won't close all the way; reverses near floor"
              className="mt-1 w-full p-2 rounded bg-slate-800 border border-slate-700"
              value={complaint}
              onChange={(e) => setComplaint(e.target.value)}
            />
          </label>

          {error && <div className="text-red-400 text-sm">{error}</div>}

          <button disabled={submitting || !door} className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 p-2 rounded font-semibold">
            {submitting ? 'Creating…' : 'Create ticket'}
          </button>
        </form>
      )}
    </div>
  );
}
