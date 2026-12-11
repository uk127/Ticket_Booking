import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getEvents, createEvent, updateEvent, deleteEvent, addSeats } from '../api/events';

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

export default function Admin() {
  const { user } = useAuth();
  if (!user || user.role !== 'admin') {
    return <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-brand-50"><div className="text-center"><h2 className="text-xl font-bold text-slate-900">Admin access required</h2><p className="text-slate-600 mt-2">You must be an administrator to manage events.</p></div></div>;
  }

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('create');
  const [form, setForm] = useState({ eventCode: '', name: '', venue: '', category: 'concert', dateTime: '', price: '', seatsAvailable: '' });
  const [editId, setEditId] = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await getEvents({ page: 1, limit: 100 });
      setEvents(res.data.events || []);
    } catch (err) { setError(err.response?.data?.error || 'Failed to load events'); }
    finally { setLoading(false); }
  };

  const openCreate = () => { setMode('create'); setForm({ eventCode: '', name: '', venue: '', category: 'concert', dateTime: '', price: '', seatsAvailable: '' }); setEditId(null); setOpen(true); };
  const openEdit = (e) => {
    setMode('edit');
    setEditId(e._id);
    setForm({ eventCode: e.eventCode, name: e.name, venue: e.venue, category: e.category, dateTime: new Date(e.dateTime).toISOString().slice(0, 16), price: e.price, seatsAvailable: e.seatsAvailable });
    setOpen(true);
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setError('');
    try {
      if (mode === 'create') { await createEvent(form); } else { await updateEvent(editId, form); }
      setOpen(false);
      load();
    } catch (err) { setError(err.response?.data?.error || 'Operation failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    try { await deleteEvent(id); load(); } catch (err) { setError(err.response?.data?.error || 'Delete failed'); }
  };

  const handleAddSeats = async (id, seats) => {
    if (!seats || seats < 1) return;
    try { await addSeats(id, parseInt(seats, 10)); load(); } catch (err) { setError(err.response?.data?.error || 'Failed to add seats'); }
  };

  if (loading) return <div className="py-20 text-center text-slate-500">Loading...</div>;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-brand-50 py-8 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
            <p className="text-slate-600">Manage events and seats.</p>
          </div>
          <button onClick={openCreate} className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-medium transition">+ Add Event</button>
        </div>

        {error && <div className="mb-6 p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-100">{error}</div>}

        <div className="rounded-2xl shadow-sm border border-slate-200 bg-white overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">Event Code</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">Name</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">Category</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">Date</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">Price</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">Seats</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e._id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-6 py-4 font-mono text-sm text-slate-600">{e.eventCode}</td>
                  <td className="px-6 py-4 text-slate-900 font-medium">{e.name}</td>
                  <td className="px-6 py-4 text-slate-600 text-sm">{e.category}</td>
                  <td className="px-6 py-4 text-slate-600 text-sm">{new Date(e.dateTime).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-slate-600">$${e.price.toFixed(2)}</td>
                  <td className="px-6 py-4 text-slate-600">{e.seatsAvailable}</td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => openEdit(e)} className="text-brand-600 text-sm font-medium hover:underline mr-3">Edit</button>
                    <button onClick={() => handleDelete(e._id)} className="text-red-600 text-sm font-medium hover:underline mr-3">Delete</button>
                    <button onClick={() => { const s = window.prompt('Seats to add:'); if (s) handleAddSeats(e._id, s); }} className="text-green-600 text-sm font-medium hover:underline">Add Seats</button>
                  </td>
                </tr>
              ))}
              {events.length === 0 && (
                <tr><td colSpan="7" className="px-6 py-8 text-center text-slate-500">No events found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6 relative">
            <button className="absolute top-4 right-4 text-slate-400 hover:text-slate-600" onClick={() => setOpen(false)}>✕</button>
            <h3 className="text-lg font-bold text-slate-900 mb-6">{mode === 'create' ? 'Add New Event' : 'Edit Event'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Event Code</label>
                <input type="text" required className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none" value={form.eventCode} onChange={(e) => setForm({ ...form, eventCode: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <input type="text" required className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Venue</label>
                <input type="text" required className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <select className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none bg-white" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((c) => (<option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Date &amp; Time</label>
                <input type="datetime-local" required className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none" value={form.dateTime} onChange={(e) => setForm({ ...form, dateTime: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Ticket Price ($)</label>
                <input type="number" step="0.01" required className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Seats Available</label>
                <input type="number" required className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none" value={form.seatsAvailable} onChange={(e) => setForm({ ...form, seatsAvailable: e.target.value })} />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setOpen(false)} className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-medium">{mode === 'create' ? 'Create Event' : 'Update Event'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
