import { useState, useEffect } from 'react';
import { getEvents } from '../api/events';
import EventCard from '../components/EventCard';

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

export default function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', category: '', minPrice: '', maxPrice: '', minDate: '', maxDate: '' });

  useEffect(() => { fetchEvents(); }, [filters.search, filters.category, filters.minPrice, filters.maxPrice, filters.minDate, filters.maxDate]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.name = filters.search;
      if (filters.category) params.category = filters.category;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.minDate) params.minDate = filters.minDate;
      if (filters.maxDate) params.maxDate = filters.maxDate;
      const res = await getEvents(params);
      setEvents(res.data.events || []);
    } catch (err) { console.error(err); setEvents([]); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-brand-50">
      <div className="bg-gradient-to-br from-brand-600 to-brand-900 text-white px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">Discover Amazing Events</h1>
        <p className="text-brand-100">Find and book tickets for concerts, conferences, sports, and theatre.</p>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
          <form onSubmit={(e) => e.preventDefault()} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="col-span-full md:col-span-3">
              <label className="block text-sm font-medium text-slate-700 mb-1">Search by name or venue</label>
              <input type="text" className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} placeholder="e.g. Rock Concert" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
              <select className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none bg-white" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
                <option value="">All categories</option>
                {CATEGORIES.map((c) => (<option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Min price ($)</label>
              <input type="number" className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none" value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Max price ($)</label>
              <input type="number" className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">From date</label>
              <input type="date" className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none" value={filters.minDate} onChange={(e) => setFilters({ ...filters, minDate: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">To date</label>
              <input type="date" className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 outline-none" value={filters.maxDate} onChange={(e) => setFilters({ ...filters, maxDate: e.target.value })} />
            </div>
            <div className="col-span-full md:col-span-3 flex items-end gap-2">
              <button type="button" onClick={fetchEvents} className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-lg transition">Search</button>
              <button type="button" onClick={() => setFilters({ search: '', category: '', minPrice: '', maxPrice: '', minDate: '', maxDate: '' })} className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition">Reset</button>
            </div>
          </form>
        </div>

        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">Upcoming Events</h2>
            <span className="text-sm text-slate-500">{events.length} event{events.length !== 1 ? 's' : ''} found</span>
          </div>

          {loading ? (
            <div className="flex justify-center py-12"><div className="flex flex-col items-center gap-2 animate-spin"><svg className="w-8 h-8 text-brand-600" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg><span className="text-slate-500">Loading events...</span></div></div>
          ) : events.length === 0 ? (
            <div className="text-center py-16"><div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400 text-2xl">🎫</div><h3 className="text-lg font-medium text-slate-900 mb-2">No events found</h3><p className="text-slate-500 max-w-xs mx-auto">Try adjusting your search or filters.</p></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (<EventCard key={event._id} event={event} />))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
