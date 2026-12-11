export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

export const CATEGORY_STYLES = {
  concert: {
    badge: 'bg-purple-100 text-purple-700 border-purple-200',
    gradient: 'from-purple-600 via-fuchsia-600 to-indigo-700',
    label: 'Concert',
  },
  conference: {
    badge: 'bg-sky-100 text-sky-700 border-sky-200',
    gradient: 'from-sky-500 via-brand-600 to-indigo-700',
    label: 'Conference',
  },
  sports: {
    badge: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    gradient: 'from-emerald-500 via-teal-600 to-cyan-700',
    label: 'Sports',
  },
  theatre: {
    badge: 'bg-rose-100 text-rose-700 border-rose-200',
    gradient: 'from-rose-500 via-pink-600 to-purple-700',
    label: 'Theatre',
  },
};

export const getCategoryStyle = (category) =>
  CATEGORY_STYLES[category] || {
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    gradient: 'from-slate-600 to-slate-800',
    label: category ? category.charAt(0).toUpperCase() + category.slice(1) : 'Event',
  };

export const formatEventDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

export const formatEventTime = (iso) =>
  new Date(iso).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
