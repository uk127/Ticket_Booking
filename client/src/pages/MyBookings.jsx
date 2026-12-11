import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getMyBookings, cancelBooking } from '../api/events';

export default function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    const load = async () => {
      try {
        const res = await getMyBookings({ page: 1, limit: 50 });
        setBookings(res.data.bookings || []);
      } catch (err) { setError(err.response?.data?.error || 'Failed to load bookings'); }
      finally { setLoading(false); }
    };
    load();
  }, [user]);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await cancelBooking(id);
      setBookings(bookings.map(b => b.id === id ? { ...b, status: 'cancelled' } : b));
    } catch (err) {
      setError(err.response?.data?.error || 'Cancellation failed');
    }
  };

  const canCancel = (b) => b.status === 'confirmed' && new Date(b.event.dateTime) > new Date();

  if (loading) return <div className="py-20 text-center text-slate-500">Loading...</div>;
  if (!user) return <div className="py-20 text-center text-slate-500">Please sign in to view bookings.</div>;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-brand-50 py-8 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
        </div>

        {error && <div className="mb-6 p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-100">{error}</div>}

        {bookings.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400 text-2xl">🎫</div>
            <h3 className="text-lg font-medium text-slate-900 mb-2">No bookings yet</h3>
            <p className="text-slate-500">You haven't booked any events yet.</p>
          </div>
        ) : (
          <div className="rounded-2xl shadow-sm border border-slate-200 bg-white overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">Event</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">Date &amp; Venue</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">Tickets</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">Total</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">Status</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{b.event.name}</div>
                      <div className="text-sm text-slate-500">{b.event.category}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {new Date(b.event.dateTime).toLocaleDateString()} &bull; {new Date(b.event.dateTime).toLocaleTimeString([], {hour:'numeric', minute:'2-digit'})}<br />
                      <span className="text-sm">{b.event.venue}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{b.tickets}</td>
                    <td className="px-6 py-4 text-slate-600 font-medium">${b.totalPrice.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${b.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {canCancel(b) ? (
                        <button onClick={() => handleCancel(b.id)} className="text-red-600 text-sm font-medium hover:underline">Cancel</button>
                      ) : (
                        <span className="text-xs text-slate-400">Cannot cancel</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
