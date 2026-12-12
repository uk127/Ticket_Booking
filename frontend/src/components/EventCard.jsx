import { Link } from 'react-router-dom';
import { getCategoryStyle, formatEventDate, formatEventTime } from '../utils/eventTheme';

export default function EventCard({ event }) {
  const soldOut = event.seatsAvailable <= 0;
  const past = new Date(event.dateTime) < new Date();
  const disabled = soldOut || past;
  const lowSeats = !disabled && event.seatsAvailable <= 5;
  const style = getCategoryStyle(event.category);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col h-full">
      <div className="h-36 relative overflow-hidden">
        {event.imageUrl ? (
          <img
            src={event.imageUrl}
            alt={event.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className={`h-full bg-gradient-to-br ${style.gradient}`} />
        )}
        <div className="absolute -right-6 -bottom-6 w-28 h-28 rounded-full bg-white/20 pointer-events-none" />
        <div className="absolute right-8 -top-8 w-20 h-20 rounded-full bg-white/20 pointer-events-none" />

        <div className="absolute inset-0 p-4 flex flex-col justify-between relative z-10">
          <div className="flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/95 text-slate-800 shadow-sm">
            {style.label}
          </span>
          {disabled ? (
            <span className="px-2.5 py-1 rounded-full bg-red-500 text-white text-xs font-semibold shadow-sm">
              {past ? 'Past event' : 'Sold out'}
            </span>
          ) : lowSeats ? (
            <span className="px-2.5 py-1 rounded-full bg-amber-400 text-amber-950 text-xs font-semibold shadow-sm">
              Only {event.seatsAvailable} left
            </span>
          ) : null}
        </div>

          <div className="relative z-10 flex items-end justify-between">
            <span className="font-mono text-xs font-medium text-white/85 bg-black/20 px-2 py-0.5 rounded">
              {event.eventCode}
            </span>
          </div>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-bold text-slate-900 leading-snug mb-3 line-clamp-2">
          {event.name}
        </h3>

        <div className="space-y-2 text-sm text-slate-600 mb-5">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>
              {formatEventDate(event.dateTime)} &bull; {formatEventTime(event.dateTime)}
            </span>
          </div>
        </div>

        <div className="mt-auto pt-4 border-t border-slate-100">
          <div className="flex items-baseline justify-between mb-4">
            <div>
              <span className="text-brand-700 font-bold text-xl">₹{event.price.toFixed(2)}</span>
              <span className="ml-1 text-slate-400 text-xs">/ ticket</span>
            </div>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
              soldOut ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-600'
            }`}>
              {event.seatsAvailable} seat{event.seatsAvailable !== 1 ? 's' : ''} left
            </span>
          </div>

          {disabled ? (
            <button
              type="button"
              disabled
              className="w-full py-2.5 px-4 rounded-xl font-semibold text-sm text-center bg-slate-100 text-slate-400 cursor-not-allowed"
            >
              {past ? 'Past event' : 'Sold out'}
            </button>
          ) : (
            <Link
              to={`/events/${event._id}`}
              className="w-full py-2.5 px-4 rounded-xl font-semibold text-sm text-center bg-brand-600 hover:bg-brand-700 text-white shadow-sm transition flex items-center justify-center gap-2"
            >
              <span>Book tickets</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
