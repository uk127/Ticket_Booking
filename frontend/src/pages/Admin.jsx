import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  addSeats,
  uploadEventImageToCloudinary,
  getEventCode
} from '../api/events';
import { CATEGORIES, getCategoryStyle, formatEventDate, formatEventTime } from '../utils/eventTheme';

const EMPTY_FORM = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'concert',
  dateTime: '',
  price: '',
  seatsAvailable: '',
  imageUrl: '',
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const VALID_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const toLocalDateTimeInput = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export default function Admin() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create / Edit modal state
  const [formOpen, setFormOpen] = useState(false);
  const [mode, setMode] = useState('create');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [modalError, setModalError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Event image upload state
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [removeExistingImage, setRemoveExistingImage] = useState(false);

  // Add Seats modal state
  const [seatsTarget, setSeatsTarget] = useState(null);
  const [seatsToAdd, setSeatsToAdd] = useState('10');
  const [seatsError, setSeatsError] = useState('');
  const [seatsSubmitting, setSeatsSubmitting] = useState(false);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const isAdmin = Boolean(user && user.role === 'admin');

  const load = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await getEvents({ page: 1, limit: 100 });
      setEvents(res.data.events || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  const fetchNextEventCode = async () => {
    try {
      const response = await getEventCode();

      setForm(prev => ({
        ...prev,
        eventCode: response.data.eventCode
      }));

    } catch (error) {
      console.error("Error generating event code:", error);
    }
  };



  if (!isAdmin) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center max-w-md w-full shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">Admin access required</h2>
          <p className="text-slate-600 text-sm mt-2">
            You must be signed in as an administrator to manage events.
          </p>
        </div>
      </div>
    );
  }

  const openCreate = () => {
    setMode('create');
    setForm(EMPTY_FORM);
    setEditId(null);
    resetImageState();
    setModalError('');
    setFormOpen(true);
  };

  const openEdit = (e) => {
    setMode('edit');
    setEditId(e._id);
    setForm({
      eventCode: e.eventCode,
      name: e.name,
      venue: e.venue,
      category: e.category,
      dateTime: toLocalDateTimeInput(e.dateTime),
      price: String(e.price),
      seatsAvailable: String(e.seatsAvailable),
      imageUrl: e.imageUrl || '',
    });
    setImagePreview(e.imageUrl || null);
    setImageFile(null);
    setRemoveExistingImage(false);
    setModalError('');
    setFormOpen(true);
  };

  const resetImageState = () => {
    setImageFile(null);
    setImagePreview(null);
    setUploadProgress(0);
    setUploadError('');
    setRemoveExistingImage(false);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!VALID_IMAGE_TYPES.includes(file.type)) {
      setUploadError('Only JPEG, PNG and WebP images are allowed.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setUploadError('Image must be smaller than 5 MB.');
      return;
    }

    setUploadError('');
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setRemoveExistingImage(false);
  };

  const handleImageRemove = () => {
    setImageFile(null);
    setRemoveExistingImage(true);
    setImagePreview(null);
    setUploadError('');
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setModalError('');

    const parsedPrice = parseFloat(form.price);
    const parsedSeats = parseInt(form.seatsAvailable, 10);

    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setModalError('Ticket price must be a non-negative number.');
      return;
    }
    if (Number.isNaN(parsedSeats) || parsedSeats < 0) {
      setModalError('Seats available must be a whole number of 0 or more.');
      return;
    }

    const payload = {
      eventCode: form.eventCode.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      dateTime: new Date(form.dateTime).toISOString(),
      price: parsedPrice,
      seatsAvailable: parsedSeats,
      imageUrl: removeExistingImage ? null : form.imageUrl || undefined,
    };

    setSubmitting(true);
    try {
      if (imageFile) {
        setUploadProgress(0);
        setUploadError('');
        let progress = 0;
        const interval = setInterval(() => {
          progress = Math.min(progress + Math.floor(Math.random() * 12) + 5, 96);
          setUploadProgress(progress);
        }, 250);
        try {
          payload.imageUrl = await uploadEventImageToCloudinary(imageFile);
          setUploadProgress(100);
        } finally {
          clearInterval(interval);
          setUploadProgress(0);
        }
      }

      if (mode === 'create') {
        await createEvent(payload);
      } else {
        await updateEvent(editId, payload);
      }
      setFormOpen(false);
      await load();
    } catch (err) {
      setModalError(err.response?.data?.error || err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteSubmitting(true);
    setError('');
    try {
      await deleteEvent(deleteTarget._id);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
      setDeleteTarget(null);
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const handleAddSeatsSubmit = async (ev) => {
    ev.preventDefault();
    if (!seatsTarget) return;
    const count = parseInt(seatsToAdd, 10);
    if (Number.isNaN(count) || count < 1) {
      setSeatsError('Please enter a whole number of at least 1 seat.');
      return;
    }
    setSeatsSubmitting(true);
    setSeatsError('');
    try {
      await addSeats(seatsTarget._id, count);
      setSeatsTarget(null);
      await load();
    } catch (err) {
      setSeatsError(err.response?.data?.error || 'Failed to add seats');
    } finally {
      setSeatsSubmitting(false);
    }
  };

  const totalSeats = events.reduce((sum, e) => sum + (e.seatsAvailable || 0), 0);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <svg className="w-8 h-8 text-brand-600 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-sm text-slate-500 font-medium">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
            <p className="text-sm text-slate-500 mt-0.5">Create, update, and manage upcoming events and seat inventory.</p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold shadow-sm transition self-start sm:self-auto"
          >
            + Add Event
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Upcoming Events</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{events.length}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Total Seats Available</div>
            <div className="text-2xl font-bold text-brand-700 mt-1">{totalSeats.toLocaleString()}</div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-700 text-sm border border-red-200">
            {error}
          </div>
        )}

        <div className="rounded-2xl shadow-sm border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[780px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Code</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Event</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Category</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Date &amp; Time</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Price</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Seats</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((e) => {
                  const style = getCategoryStyle(e.category);
                  return (
                    <tr key={e._id} className="hover:bg-slate-50/70 transition">
                      <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-600">{e.eventCode}</td>
                      <td className="px-6 py-4">
                        <div className="text-slate-900 font-semibold">{e.name}</div>
                        <div className="text-xs text-slate-500">{e.venue}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style.badge}`}>
                          {style.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600 text-sm">
                        <div>{formatEventDate(e.dateTime)}</div>
                        <div className="text-xs text-slate-400">{formatEventTime(e.dateTime)}</div>
                      </td>
                      <td className="px-6 py-4 text-slate-900 font-semibold text-sm">
                        ₹{Number(e.price).toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${e.seatsAvailable <= 0
                            ? 'bg-red-100 text-red-700'
                            : e.seatsAvailable <= 5
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-700'
                            }`}
                        >
                          {e.seatsAvailable}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(e)}
                            className="px-2.5 py-1 rounded-lg text-brand-700 hover:bg-brand-50 text-xs font-semibold transition"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSeatsTarget(e);
                              setSeatsToAdd('10');
                              setSeatsError('');
                            }}
                            className="px-2.5 py-1 rounded-lg text-emerald-700 hover:bg-emerald-50 text-xs font-semibold transition"
                          >
                            + Seats
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(e)}
                            className="px-2.5 py-1 rounded-lg text-red-600 hover:bg-red-50 text-xs font-semibold transition"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {events.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-slate-500 text-sm">
                      No upcoming events found. Click &ldquo;+ Add Event&rdquo; to create one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create / Edit Event Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setFormOpen(false)} />
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6 relative z-10">
            <button
              type="button"
              aria-label="Close modal"
              className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              onClick={() => setFormOpen(false)}
            >
              ✕
            </button>
            <h3 className="text-lg font-bold text-slate-900 mb-5">
              {mode === 'create' ? 'Add New Event' : 'Edit Event'}
            </h3>
            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-700 text-sm border border-red-200">
                {modalError}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Event Code</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="e.g. ROCK-2026"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                    value={form.eventCode}
                    onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={fetchNextEventCode}
                    disabled={!!form.eventCode}
                    title={form.eventCode ? "Event code generated" : "Generate event code"}
                    className="absolute right-0 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center border rounded-xl p-2.5 hover:bg-gray-100 disabled:opacity-50"
                  >
                    {form.eventCode ? (
                      <span className="text-green-800 text-xl">✓</span>
                    ) : (
                      <span className="text-xl">↻</span>
                    )}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Summer Rock Festival"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Venue</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Madison Square Garden"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <select
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none bg-white"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c.charAt(0).toUpperCase() + c.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Date &amp; Time</label>
                <input
                  type="datetime-local"
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                  value={form.dateTime}
                  onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Ticket Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Seats Available</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                    value={form.seatsAvailable}
                    onChange={(e) => setForm({ ...form, seatsAvailable: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Event Image</label>
                <div>
                  <input
                    type="file"
                    accept=".jpeg,.jpg,.png,.webp"
                    disabled={submitting}
                    className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                    onChange={handleImageChange}
                  />
                </div>
                {uploadError && (
                  <p className="mt-1.5 text-xs text-red-600">{uploadError}</p>
                )}
                {imagePreview && (
                  <div className="mt-3 flex items-center gap-3">
                    <img
                      src={imagePreview}
                      alt={form.name || 'Event preview'}
                      className="w-32 h-32 rounded-xl border border-slate-200 object-cover bg-slate-50"
                    />
                    <div className="flex-1">
                      <p className="text-xs text-slate-500">
                        {imageFile ? 'Selected image will be uploaded on save.' : 'Current event image.'}
                      </p>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleImageRemove}
                        className="text-xs text-red-600 hover:underline font-medium"
                      >
                        {imageFile ? 'Remove selection' : 'Remove image'}
                      </button>
                    </div>
                  </div>
                )}
                {uploadProgress > 0 && (
                  <div className="mt-3 w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-brand-600"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                )}
              </div>
              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-300 text-white rounded-xl text-sm font-semibold transition"
                >
                  {submitting
                    ? 'Saving...'
                    : mode === 'create'
                      ? 'Create Event'
                      : 'Update Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Seats Modal */}
      {seatsTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setSeatsTarget(null)} />
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 relative z-10">
            <h3 className="text-lg font-bold text-slate-900 mb-1">Add Seats</h3>
            <p className="text-sm text-slate-500 mb-4">
              {seatsTarget.name} (currently {seatsTarget.seatsAvailable} available)
            </p>
            {seatsError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-700 text-sm border border-red-200">
                {seatsError}
              </div>
            )}
            <form onSubmit={handleAddSeatsSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Number of seats to add</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={seatsToAdd}
                  onChange={(e) => setSeatsToAdd(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSeatsTarget(null)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={seatsSubmitting}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white rounded-xl text-sm font-semibold transition"
                >
                  {seatsSubmitting ? 'Adding...' : 'Add Seats'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setDeleteTarget(null)} />
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 relative z-10">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Delete Event?</h3>
            <p className="text-sm text-slate-600 mb-6">
              Are you sure you want to delete <span className="font-semibold text-slate-900">{deleteTarget.name}</span>?
              This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteSubmitting}
                onClick={handleDeleteConfirm}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white rounded-xl text-sm font-semibold transition"
              >
                {deleteSubmitting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
