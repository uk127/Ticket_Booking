import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getEvent, bookTickets } from '../api/events';

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getEvent(id);
        setEvent(res.data.event);
      } catch (err) { setError('Event not found'); }
      finally { setLoading(false); }
    };
    load();
  }, [id]);

  const handleBook = async (e) => {
    e.preventDefault();
    setError('');
    setBookingLoading(true);
    try {
      const res = await bookTickets(id, parseInt(tickets, 10));
      setBooking(res.data.booking);
      navigate('/my-bookings');
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed');
    } finally { setBookingLoading(false); }
  };

  if (loading) return <div className="py-20 text-center text-slate-500">Loading...</div>;
  if (!event) return <div className="py-20 text-center"><p className="text-red-600">{error || 'Event not found'}</p><Link to="/" className="text-brand-600 underline">Back to events</Link></div>;

  const past = new Date(event.dateTime) < new Date();
  const soldOut = event.seatsAvailable <= 0;
  const disabled = past || soldOut || !user;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-brand-50 py-8 px-6">
      <div className="max-w-3xl mx-auto">
        {!user && <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-6"><p className="text-amber-800 text-sm">Please <Link to="/login" className="font-semibold underline">sign in</Link> to book tickets.</p></div>}

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">{event.name}</h1>
          <p className="text-slate-500 mb-6">{event.venue} &bull; {new Date(event.dateTime).toLocaleDateString()} &bull; {new Date(event.dateTime).toLocaleTimeString([], {hour:'numeric', minute:'2-digit'})}</p>
          <p className="text-brand-600 font-bold text-xl mb-6">${event.price.toFixed(2)} per ticket</p>
          <p className="text-sm text-slate-600 mb-6">{event.seatsAvailable} seats available</p>

          {!disabled && (
            <form onSubmit={handleBook} className="space-y-4 max-w-sm">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Number of tickets</label>
                <div className="flex items-center gap-3">
                  <button type="button" disabled={tickets <= 1} onClick={() => setTickets(tickets - 1)} className="w-10 h-10 rounded-lg border border-slate-300 flex items-center justify-center hover:bg-slate-50">−</button>
                  <input type="number" min="1" max={event.seatsAvailable} value={tickets} onChange={(e) => setTickets(e.target.value)} className="w-16 px-3 py-2 rounded-lg border border-slate-300 text-center outline-none" readOnly />
                  <button type="button" disabled={tickets >= event.seatsAvailable} onClick={() => setTickets(tickets + 1)} className="w-10 h-10 rounded-lg border border-slate-300 flex items-center justify-center hover:bg-slate-50">+</button>
                </div>
                <p className="text-xs text-slate-400 mt-1">Total: ${(event.price * tickets).toFixed(2)}</p>
              </div>
              <button type="submit" disabled={bookingLoading} className="w-full py-4 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-300 text-white font-bold rounded-xl transition">
                {bookingLoading ? 'Booking...' : 'Book Tickets'}
              </button>
            </form>
          )}

          {disabled && <p className="text-sm text-red-600">{user ? (past ? 'This event has already started.' : 'This event is sold out.') : 'Please sign in to book.'}</p>}
          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        </div>

        {booking && (
          <div className="mt-8 bg-green-50 border border-green-200 rounded-xl p-6">
            <h3 className="text-green-800 font-bold mb-2">Booking Confirmed!</h3>
            <p className="text-green-700">You booked <span className="font-semibold">{booking.tickets}</span> ticket(s) for <span className="font-semibold">{event.name}</span>. Total: ${booking.totalPrice.toFixed(2)}.</p>
            <Link to="/my-bookings" className="mt-4 inline-block text-brand-600 font-semibold underline">View My Bookings</Link>
          </div>
        )}
      </div>
    </div>
  );
}
