import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '' });
  const [error, setError] = useState(null);

  async function load() {
    try {
      const res = await api.customers.list(search);
      setCustomers(res.customers);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleSearch(e) {
    e.preventDefault();
    load();
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError(null);
    try {
      await api.customers.create(form);
      setForm({ name: '', email: '', phone: '', address: '' });
      setShowNew(false);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Customers</h1>
        <button
          onClick={() => setShowNew((v) => !v)}
          className="bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded text-sm"
        >
          {showNew ? 'Cancel' : 'New customer'}
        </button>
      </div>

      {showNew && (
        <form onSubmit={handleCreate} className="bg-slate-900 border border-slate-800 p-4 rounded-lg grid grid-cols-2 gap-3">
          <input required placeholder="Name" className="p-2 rounded bg-slate-800 border border-slate-700 col-span-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input type="email" placeholder="Email" className="p-2 rounded bg-slate-800 border border-slate-700" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input placeholder="Phone" className="p-2 rounded bg-slate-800 border border-slate-700" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input placeholder="Address" className="p-2 rounded bg-slate-800 border border-slate-700 col-span-2" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          {error && <div className="text-red-400 text-sm col-span-2">{error}</div>}
          <button className="col-span-2 bg-blue-600 hover:bg-blue-500 p-2 rounded font-semibold">Create</button>
        </form>
      )}

      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          placeholder="Search name, email, phone…"
          className="flex-1 p-2 rounded bg-slate-800 border border-slate-700"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="bg-slate-700 hover:bg-slate-600 px-3 rounded">Search</button>
      </form>

      <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-800/50 text-slate-400 text-left">
            <tr>
              <th className="p-2">Name</th>
              <th className="p-2">Phone</th>
              <th className="p-2">Email</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c._id} className="border-t border-slate-800">
                <td className="p-2">
                  <Link to={`/customers/${c._id}`} className="text-blue-400 hover:underline">
                    {c.name}
                  </Link>
                </td>
                <td className="p-2">{c.phone || '—'}</td>
                <td className="p-2">{c.email || '—'}</td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan={3} className="p-4 text-center text-slate-500">
                  No customers yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
