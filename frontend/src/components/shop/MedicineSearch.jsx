import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';

const CATALOG = '/medicine-shopping';

export const MedicineSearch = ({ large = false }) => {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const onCatalog = pathname === CATALOG;
  const activeQuery = onCatalog ? params.get('q') || '' : '';
  const [text, setText] = useState(activeQuery);

  useEffect(() => setText(activeQuery), [activeQuery]);

  const goTo = (query, replace) =>
    navigate(query.trim() ? `${CATALOG}?q=${encodeURIComponent(query)}` : CATALOG, { replace });

  return (
    <form
      role="search"
      className="relative w-full"
      onSubmit={(e) => {
        e.preventDefault();
        goTo(text, onCatalog);
      }}
    >
      <Search className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-teal-700 ${large ? 'h-6 w-6' : 'h-5 w-5'}`} />
      <input
        type="search"
        aria-label="Search medicines"
        placeholder="Search medicines"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          if (onCatalog) goTo(e.target.value, true);
        }}
        className={`w-full rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30 ${
          large ? 'h-14 pl-14 pr-4 text-lg sm:pr-28' : 'h-11 pl-12 pr-4 text-base'
        }`}
      />
      {large && (
        <button
          type="submit"
          className="absolute right-2 top-2 hidden h-10 rounded-md sm:block bg-teal-700 px-5 text-base font-semibold text-white hover:bg-teal-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
        >
          Search
        </button>
      )}
    </form>
  );
};
