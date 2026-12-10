import React from 'react';

const STATUS_OPTIONS = ['All', 'Watching', 'Want to Watch', 'Watched'];

/**
 * Editorial filter & search strip.
 * Uses underline tabs for watch status, a restrained Favorites toggle, and a clean search field.
 */
export default function FilterBar({
  statusFilter,
  onStatusChange,
  favoritesOnly,
  onToggleFavoritesOnly,
  searchQuery,
  onSearchChange,
  statusCounts,
}) {
  return (
    <section
      aria-label="Filter collection"
      className="mb-9 border-b border-[#232936] flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 lg:pb-0"
    >
      {/* Status Underline Tabs */}
      <nav className="flex flex-wrap items-center gap-5 sm:gap-7" aria-label="Watch status">
        {STATUS_OPTIONS.map((status) => {
          const isActive = statusFilter === status;
          const count = statusCounts[status] ?? 0;

          return (
            <button
              key={status}
              type="button"
              onClick={() => onStatusChange(status)}
              className={`pb-3 lg:pb-4 text-xs sm:text-sm tracking-wide border-b-2 transition-colors cursor-pointer ${
                isActive
                  ? 'border-[#C94A4E] text-[#C3E4FF] font-semibold'
                  : 'border-transparent text-[#829BB2] font-medium hover:text-[#A9D6F5]'
              }`}
            >
              {status}
              <span
                className={`ml-2 text-[11px] font-semibold ${
                  isActive ? 'text-[#D45559]' : 'text-[#829BB2]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Favorites Toggle & Local Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 lg:pb-3">
        <button
          type="button"
          onClick={onToggleFavoritesOnly}
          aria-pressed={favoritesOnly}
          className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs uppercase tracking-wider font-semibold rounded-sm border transition-colors cursor-pointer ${
            favoritesOnly
              ? 'bg-[#B83B3E] text-[#FAF8F5] border-[#B83B3E]'
              : 'bg-[#171B24] text-[#A9D6F5] border-[#2A3140] hover:border-[#4B5568] hover:text-[#C3E4FF]'
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={favoritesOnly ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.8"
            className="w-3.5 h-3.5"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
            />
          </svg>
          Favorites
        </button>

        <div className="relative w-full sm:w-64">
          <label htmlFor="collection-search" className="sr-only">
            Filter saved series
          </label>
          <input
            id="collection-search"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search title or genre..."
            className="w-full bg-[#171B24] border border-[#2A3140] rounded-sm px-3 py-2 pr-12 text-xs sm:text-sm font-normal text-[#A9D6F5] placeholder:text-[#829BB2]/70 focus:outline-none focus:border-[#C94A4E]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium uppercase tracking-wider text-[#829BB2] hover:text-[#C3E4FF] cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
