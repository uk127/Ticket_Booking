import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getEvent, bookTickets } from '../api/events';
import { getCategoryStyle, formatEventDate, formatEventTime } from '../utils/eventTheme';

export default function EventDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getEvent(id);
        setEvent(res.data.event);
      } catch (err) {
        setError(err.response?.data?.error || 'Event not found');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleQuantityChange = (next) => {
    if (!event) return;
    const maxSeats = Math.max(1, event.seatsAvailable);
    const parsed = parseInt(next, 10);
    if (Number.isNaN(parsed)) {
      setTickets(1);
      return;
    }
    setTickets(Math.min(maxSeats, Math.max(1, parsed)));
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setError('');
    setBookingLoading(true);
    const qty = parseInt(tickets, 10);
    try {
      const res = await bookTickets(id, qty);
      setBooking(res.data.booking);
      setEvent((prev) =>
        prev ? { ...prev, seatsAvailable: Math.max(0, prev.seatsAvailable - qty) } : prev
      );
      setTickets(1);
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <svg className="w-8 h-8 text-brand-600 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-sm text-slate-500 font-medium">Loading event details...</span>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center max-w-md w-full shadow-sm">
          <p className="text-red-600 font-semibold mb-3">{error || 'Event not found'}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition"
          >
            Back to events
          </Link>
        </div>
      </div>
    );
  }

  const past = new Date(event.dateTime) < new Date();
  const soldOut = event.seatsAvailable <= 0;
  const disabled = past || soldOut || !user;
  const style = getCategoryStyle(event.category);
  const totalCost = event.price * tickets;

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-600 mb-6 transition"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to events
        </Link>

        {!user && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-amber-900 text-sm font-medium">
              Sign in to reserve seats and manage your bookings.
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/login"
                className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-1.5 rounded-lg border border-amber-300 bg-white hover:bg-amber-100 text-amber-900 text-xs font-semibold transition"
              >
                Create account
              </Link>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="relative h-64 sm:h-80 overflow-hidden">
            {event.imageUrl ? (
              <img
                src={event.imageUrl}
                alt={event.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className={`h-full bg-gradient-to-br ${style.gradient}`} />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
            <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-white/10 pointer-events-none" />
            <div className="absolute inset-0 p-6 sm:p-8 flex flex-col relative z-10">
              <div className="flex flex-wrap items-center gap-2 mb-4 relative z-10">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/95 text-slate-800">
                  {style.label}
                </span>
                <span className="font-mono text-xs font-medium bg-black/25 px-2.5 py-1 rounded-full">
                  {event.eventCode}
                </span>
                {(past || soldOut) && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-500 text-white">
                    {past ? 'Past event' : 'Sold out'}
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {event.name}
              </h1>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 mb-6 border-b border-slate-100">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">Venue</div>
                <div className="text-sm font-semibold text-slate-800">{event.venue}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">Date &amp; Time</div>
                <div className="text-sm font-semibold text-slate-800">
                  {formatEventDate(event.dateTime)}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{formatEventTime(event.dateTime)}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">Price &amp; Seats</div>
                <div className="text-lg font-bold text-brand-700">
                  ₹{event.price.toFixed(2)}{' '}
                  <span className="text-xs font-normal text-slate-500">/ ticket</span>
                </div>
                <div className={`text-xs font-semibold mt-0.5 ${soldOut ? 'text-red-600' : 'text-emerald-600'}`}>
                  {event.seatsAvailable} seat{event.seatsAvailable !== 1 ? 's' : ''} available
                </div>
              </div>
            </div>

            {!disabled ? (
              <form onSubmit={handleBook} className="space-y-5 max-w-md">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Select number of tickets
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={tickets <= 1}
                      onClick={() => handleQuantityChange(tickets - 1)}
                      aria-label="Decrease tickets"
                      className="w-11 h-11 rounded-xl border border-slate-300 bg-white flex items-center justify-center text-lg font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                    >
                      &minus;
                    </button>
                    <input
                      type="number"
                      min="1"
                      max={event.seatsAvailable}
                      value={tickets}
                      onChange={(e) => handleQuantityChange(e.target.value)}
                      className="w-20 h-11 px-3 rounded-xl border border-slate-300 text-center font-semibold text-slate-900 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                    />
                    <button
                      type="button"
                      disabled={tickets >= event.seatsAvailable}
                      onClick={() => handleQuantityChange(tickets + 1)}
                      aria-label="Increase tickets"
                      className="w-11 h-11 rounded-xl border border-slate-300 bg-white flex items-center justify-center text-lg font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-between">
                  <span className="text-sm text-slate-600">
                    ₹{event.price.toFixed(2)} &times; {tickets} ticket{tickets !== 1 ? 's' : ''}
                  </span>
                  <span className="text-xl font-bold text-brand-900">₹{totalCost.toFixed(2)}</span>
                </div>

                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full py-3.5 px-6 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-300 text-white font-bold rounded-xl shadow-sm transition"
                >
                  {bookingLoading
                    ? 'Confirming booking...'
                    : `Book ${tickets} Ticket${tickets !== 1 ? 's' : ''} — ₹${totalCost.toFixed(2)}`}
                </button>
              </form>
            ) : (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-600">
                {user
                  ? past
                    ? 'Booking is closed because this event has already started.'
                    : 'All seats for this event have been sold out.'
                  : 'Please sign in above to book tickets for this event.'}
              </div>
            )}

            {error && (
              <div className="mt-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                {error}
              </div>
            )}
          </div>
        </div>

        {booking && (
          <div className="mt-6 bg-emerald-50 border border-emerald-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-emerald-900 font-bold text-lg mb-1">Booking Confirmed!</h3>
                <p className="text-emerald-800 text-sm mb-4">
                  You booked <span className="font-semibold">{booking.tickets}</span> ticket
                  {booking.tickets !== 1 ? 's' : ''} for <span className="font-semibold">{event.name}</span>.
                  Total paid: <span className="font-semibold">${booking.totalPrice.toFixed(2)}</span>.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/my-bookings"
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition"
                  >
                    View My Bookings
                  </Link>
                  <Link
                    to="/"
                    className="px-4 py-2 rounded-xl bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-900 text-sm font-semibold transition"
                  >
                    Browse More Events
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
