import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';

const DOOR_TYPES = ['sectional', 'rolling', 'tilt-up', 'one-piece', 'custom'];
const PANEL_MATERIALS = ['steel', 'aluminum', 'wood', 'fiberglass', 'vinyl', 'glass', 'other'];

const BLANK_DOOR = {
  serviceAddress: '',
  label: '',
  doorType: 'sectional',
  manufacturer: '',
  model: '',
  widthInches: '',
  heightInches: '',
  panelMaterial: 'steel',
  openerBrand: '',
  openerModel: '',
  notes: '',
};

export default function CustomerDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [showNewDoor, setShowNewDoor] = useState(false);
  const [doorForm, setDoorForm] = useState(BLANK_DOOR);

  async function load() {
    try {
      const res = await api.customers.get(id);
      setData(res);
      // Prefill serviceAddress with customer's mailing address as a convenience
      if (res.customer?.address) {
        setDoorForm((f) => ({ ...f, serviceAddress: f.serviceAddress || res.customer.address }));
      }
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  async function addDoor(e) {
    e.preventDefault();
    setError(null);
    try {
      const body = { ...doorForm };
      if (body.widthInches === '' || body.widthInches == null) delete body.widthInches;
      else body.widthInches = parseFloat(body.widthInches);
      if (body.heightInches === '' || body.heightInches == null) delete body.heightInches;
      else body.heightInches = parseFloat(body.heightInches);
      if (!body.label) delete body.label;
      await api.customers.addDoor(id, body);
      setDoorForm(BLANK_DOOR);
      setShowNewDoor(false);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (error && !data) return <div className="text-red-400">{error}</div>;
  if (!data) return <div>Loading…</div>;
  const { customer, doors } = data;

  return (
    <div className="space-y-6">
      <Link to="/customers" className="text-sm text-slate-400 hover:text-slate-200">← Customers</Link>
      <div>
        <h1 className="text-2xl font-semibold">{customer.name}</h1>
        <div className="text-slate-400 text-sm">
          {customer.phone || '—'} · {customer.email || '—'}
        </div>
        {customer.address && <div className="text-slate-500 text-sm">Billing: {customer.address}</div>}
      </div>

      <section>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold">Doors ({doors.length})</h2>
          <button
            onClick={() => setShowNewDoor((v) => !v)}
            className="bg-blue-600 hover:bg-blue-500 px-3 py-1 rounded text-sm"
          >
            {showNewDoor ? 'Cancel' : 'Add door'}
          </button>
        </div>

        {showNewDoor && (
          <form onSubmit={addDoor} className="bg-slate-900 border border-slate-800 p-4 rounded-lg grid grid-cols-2 gap-3 mb-3">
            <input required placeholder="Service address" className="p-2 rounded bg-slate-800 border border-slate-700 col-span-2" value={doorForm.serviceAddress} onChange={(e) => setDoorForm({ ...doorForm, serviceAddress: e.target.value })} />
            <input placeholder="Label (e.g. 'Main door', 'Bay 2')" className="p-2 rounded bg-slate-800 border border-slate-700" value={doorForm.label} onChange={(e) => setDoorForm({ ...doorForm, label: e.target.value })} />
            <select className="p-2 rounded bg-slate-800 border border-slate-700" value={doorForm.doorType} onChange={(e) => setDoorForm({ ...doorForm, doorType: e.target.value })}>
              {DOOR_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <input placeholder="Manufacturer (e.g. Clopay)" className="p-2 rounded bg-slate-800 border border-slate-700" value={doorForm.manufacturer} onChange={(e) => setDoorForm({ ...doorForm, manufacturer: e.target.value })} />
            <input placeholder="Model" className="p-2 rounded bg-slate-800 border border-slate-700" value={doorForm.model} onChange={(e) => setDoorForm({ ...doorForm, model: e.target.value })} />
            <input type="number" step="0.1" placeholder="Width (inches)" className="p-2 rounded bg-slate-800 border border-slate-700" value={doorForm.widthInches} onChange={(e) => setDoorForm({ ...doorForm, widthInches: e.target.value })} />
            <input type="number" step="0.1" placeholder="Height (inches)" className="p-2 rounded bg-slate-800 border border-slate-700" value={doorForm.heightInches} onChange={(e) => setDoorForm({ ...doorForm, heightInches: e.target.value })} />
            <select className="p-2 rounded bg-slate-800 border border-slate-700" value={doorForm.panelMaterial} onChange={(e) => setDoorForm({ ...doorForm, panelMaterial: e.target.value })}>
              {PANEL_MATERIALS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <input placeholder="Opener brand (e.g. LiftMaster)" className="p-2 rounded bg-slate-800 border border-slate-700" value={doorForm.openerBrand} onChange={(e) => setDoorForm({ ...doorForm, openerBrand: e.target.value })} />
            <input placeholder="Opener model" className="p-2 rounded bg-slate-800 border border-slate-700" value={doorForm.openerModel} onChange={(e) => setDoorForm({ ...doorForm, openerModel: e.target.value })} />
            {error && <div className="text-red-400 text-sm col-span-2">{error}</div>}
            <button className="col-span-2 bg-blue-600 hover:bg-blue-500 p-2 rounded font-semibold">Add door</button>
          </form>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-800/50 text-slate-400 text-left">
              <tr>
                <th className="p-2">Address / label</th>
                <th className="p-2">Type</th>
                <th className="p-2">Manufacturer</th>
                <th className="p-2">Size</th>
                <th className="p-2">Opener</th>
              </tr>
            </thead>
            <tbody>
              {doors.map((d) => (
                <tr key={d._id} className="border-t border-slate-800">
                  <td className="p-2">
                    <div>{d.serviceAddress}</div>
                    {d.label && <div className="text-xs text-slate-500">{d.label}</div>}
                  </td>
                  <td className="p-2">{d.doorType}</td>
                  <td className="p-2">{`${d.manufacturer || ''} ${d.model || ''}`.trim() || '—'}</td>
                  <td className="p-2 text-xs text-slate-400">
                    {d.widthInches && d.heightInches ? `${d.widthInches}" × ${d.heightInches}"` : '—'}
                  </td>
                  <td className="p-2 text-xs">
                    {d.openerBrand ? `${d.openerBrand} ${d.openerModel || ''}`.trim() : '—'}
                  </td>
                </tr>
              ))}
              {doors.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-slate-500">
                    No doors on file.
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
