import { useState, useEffect, useCallback } from 'react';
import { getEvents } from '../api/events';
import EventCard from '../components/EventCard';
import { CATEGORIES } from '../utils/eventTheme';

const INITIAL_FILTERS = {
  search: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  minDate: '',
  maxDate: '',
};

const PAGE_LIMIT = 21;

export default function Home() {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const fetchEvents = useCallback(async (targetPage = page, activeFilters = filters) => {
    setLoading(true);
    setError('');
    try {
      const params = { page: targetPage, limit: PAGE_LIMIT };
      if (activeFilters.search.trim()) params.name = activeFilters.search.trim();
      if (activeFilters.category) params.category = activeFilters.category;
      if (activeFilters.minPrice !== '') params.minPrice = activeFilters.minPrice;
      if (activeFilters.maxPrice !== '') params.maxPrice = activeFilters.maxPrice;
      if (activeFilters.minDate) params.minDate = activeFilters.minDate;
      if (activeFilters.maxDate) params.maxDate = activeFilters.maxDate;

      const res = await getEvents(params);
      setEvents(res.data.events || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load events. Please try again.');
      setEvents([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEvents(page, filters);
    }, 200);
    return () => clearTimeout(timer);
  }, [page, filters, fetchEvents]);

  const updateFilter = (key, value) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setPage(1);
    setFilters(INITIAL_FILTERS);
  };

  const hasActiveFilters = Object.values(filters).some((v) => v !== '');
  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  return (
    <div className="bg-slate-50">
      <section className="bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-brand-100 text-xs font-semibold tracking-wide uppercase mb-4">
            Live &amp; Upcoming
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
            Discover Amazing Events
          </h1>
          <p className="text-brand-100 text-base sm:text-lg max-w-2xl">
            Find and book tickets for concerts, conferences, sports matches, and theatre performances near you.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-6 mb-8 -mt-14 relative z-10">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchEvents(1, filters);
              setPage(1);
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4"
          >
            <div className="sm:col-span-2 lg:col-span-4">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                Search events
              </label>
              <input
                type="text"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                placeholder="e.g. Rock Concert"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                Category
              </label>
              <select
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none bg-white transition"
                value={filters.category}
                onChange={(e) => updateFilter('category', e.target.value)}
              >
                <option value="">All categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                Min price (₹)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition"
                value={filters.minPrice}
                onChange={(e) => updateFilter('minPrice', e.target.value)}
              />
            </div>

            <div className="lg:col-span-3">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                Max price (₹)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Any"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition"
                value={filters.maxPrice}
                onChange={(e) => updateFilter('maxPrice', e.target.value)}
              />
            </div>

            <div className="lg:col-span-3">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                From date
              </label>
              <input
                type="date"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition"
                value={filters.minDate}
                onChange={(e) => updateFilter('minDate', e.target.value)}
              />
            </div>

            <div className="lg:col-span-3">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                To date
              </label>
              <input
                type="date"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition"
                value={filters.maxDate}
                onChange={(e) => updateFilter('maxDate', e.target.value)}
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-6 flex items-end justify-end gap-2.5">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-xl transition"
                >
                  Reset
                </button>
              )}
              <button
                type="submit"
                className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-xl shadow-sm transition"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">Upcoming Events</h2>
            <span className="text-sm font-medium text-slate-500">
              {total} event{total !== 1 ? 's' : ''} found
            </span>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-700 text-sm border border-red-200 flex items-center justify-between gap-4">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => fetchEvents(page, filters)}
                className="px-3 py-1 rounded-lg bg-red-100 hover:bg-red-200 text-red-800 font-semibold text-xs transition shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="flex flex-col items-center gap-3">
                <svg className="w-8 h-8 text-brand-600 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span className="text-sm text-slate-500 font-medium">Loading events...</span>
              </div>
            </div>
          ) : events.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 text-center py-16 px-4">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">No events found</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto mb-5">
                {hasActiveFilters
                  ? 'No upcoming events match your current search or filters.'
                  : 'There are no upcoming events scheduled right now.'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map((event) => (
                  <EventCard key={event._id} event={event} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-3">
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
    </div>
  );
}
