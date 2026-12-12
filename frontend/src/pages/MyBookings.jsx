import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyBookings, cancelBooking } from '../api/events';
import { formatEventDate, formatEventTime } from '../utils/eventTheme';

const PAGE_LIMIT = 20;

export default function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmId, setConfirmId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const load = useCallback(async (targetPage = page) => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await getMyBookings({ page: targetPage, limit: PAGE_LIMIT });
      setBookings(res.data.bookings || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [user, page]);

  useEffect(() => {
    load(page);
  }, [page, load]);

  const handleCancel = async (id) => {
    setCancellingId(id);
    setError('');
    try {
      await cancelBooking(id);
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)));
      setConfirmId(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Cancellation failed');
    } finally {
      setCancellingId(null);
    }
  };

  const canCancel = (b) =>
    b.status === 'confirmed' && b.event && new Date(b.event.dateTime) > new Date();

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <svg className="w-8 h-8 text-brand-600 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-sm text-slate-500 font-medium">Loading your bookings...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-20 text-center px-4">
        <p className="text-slate-600 mb-4">Please sign in to view your bookings.</p>
        <Link to="/login" className="px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              View your tickets and cancel upcoming reservations.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition self-start sm:self-auto"
          >
            Browse Events
          </Link>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-700 text-sm border border-red-200">
            {error}
          </div>
        )}

        {bookings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 text-center py-16 px-4">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-1">No bookings yet</h3>
            <p className="text-sm text-slate-500 mb-6">You haven&apos;t booked any events yet.</p>
            <Link
              to="/"
              className="inline-block px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition"
            >
              Discover Events
            </Link>
          </div>
        ) : (
          <>
            <div className="rounded-2xl shadow-sm border border-slate-200 bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[680px]">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Event</th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Date &amp; Venue</th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Tickets</th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Total</th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50/70 transition">
                        <td className="px-6 py-4">
                          {b.event ? (
                            <>
                              <Link
                                to={`/events/${b.event._id}`}
                                className="font-semibold text-slate-900 hover:text-brand-600 transition"
                              >
                                {b.event.name}
                              </Link>
                              <div className="text-xs text-slate-500 capitalize mt-0.5">{b.event.category}</div>
                            </>
                          ) : (
                            <span className="font-medium text-slate-400 italic">Event removed</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {b.event ? (
                            <>
                              <div className="font-medium text-slate-800">
                                {formatEventDate(b.event.dateTime)} &bull; {formatEventTime(b.event.dateTime)}
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5">{b.event.venue}</div>
                            </>
                          ) : (
                            <span className="text-xs text-slate-400">&mdash;</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-slate-700">{b.tickets}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                          ${Number(b.totalPrice).toFixed(2)}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                              b.status === 'confirmed'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {canCancel(b) ? (
                            confirmId === b.id ? (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={cancellingId === b.id}
                                  onClick={() => handleCancel(b.id)}
                                  className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold disabled:opacity-50 transition"
                                >
                                  {cancellingId === b.id ? 'Cancelling...' : 'Confirm'}
                                </button>
                                <button
                                  type="button"
                                  disabled={cancellingId === b.id}
                                  onClick={() => setConfirmId(null)}
                                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition"
                                >
                                  Keep
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmId(b.id)}
                                className="px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 text-xs font-semibold transition"
                              >
                                Cancel
                              </button>
                            )
                          ) : (
                            <span className="text-xs text-slate-400">
                              {b.status === 'cancelled' ? 'Cancelled' : 'Past event'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Previous
                </button>
                <span className="text-sm font-medium text-slate-600 px-2">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
