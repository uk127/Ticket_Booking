import { Link } from 'react-router-dom';

const CATEGORY_COLORS = {
  concert: 'bg-purple-100 text-purple-700',
  conference: 'bg-blue-100 text-blue-700',
  sports: 'bg-green-100 text-green-700',
  theatre: 'bg-pink-100 text-pink-700',
};

const formatDate = (iso) => new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
const formatTime = (iso) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

export default function EventCard({ event }) {
  const soldOut = event.seatsAvailable <= 0;
  const past = new Date(event.dateTime) < new Date();
  const disabled = soldOut || past;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition">
      <div className="h-48 bg-slate-100 relative overflow-hidden">
        <span className={`absolute top-3 left-3 px-2 py-1 rounded text-xs font-semibold ${CATEGORY_COLORS[event.category] || 'bg-slate-100 text-slate-700'}`}>
          {event.category.charAt(0).toUpperCase() + event.category.slice(1)}
        </span>
        {disabled && (
          <span className="absolute top-3 right-3 px-2 py-1 rounded bg-red-100 text-red-700 text-xs font-semibold">
            {past ? 'Past' : 'Sold out'}
          </span>
        )}
      </div>
      <div className="p-5">
        <h3 className="text-lg font-bold text-slate-900 leading-snug mb-2">{event.name}</h3>
        <p className="text-slate-500 text-sm mb-3">
          {event.venue} &bull; {formatDate(event.dateTime)} &bull; {formatTime(event.dateTime)}
        </p>
        <div className="mb-4">
          <span className="text-brand-600 font-bold text-lg">${event.price.toFixed(2)}</span>
          <span className="ml-2 text-slate-400 text-sm">per ticket</span>
        </div>
        <div className="mb-4">
          <span className={`text-sm font-medium ${soldOut ? 'text-red-600' : 'text-slate-600'}`}>
            {event.seatsAvailable} seats available
          </span>
        </div>
        <Link to={`/events/${event._id}`}>
          <button className="w-full py-3 px-4 rounded-lg font-semibold text-center transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2" disabled={disabled}>
            {disabled ? (past ? 'Past event' : 'Sold out') : 'Book tickets'}
          </button>
        </Link>
      </div>
    </div>
  );
}
