import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Editorial cinema masthead for "My Series".
 * Displays a refined navigation bar, optional collection hero/stats, and primary action.
 */
export default function Header({ stats, onOpenAddModal, showHero = true }) {
  return (
    <header className="border-b border-[#232936] bg-[#11141B]">
      {/* Top Navigation Bar */}
      <div className={showHero ? 'border-b border-[#1D222E]' : ''}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="text-xl font-bold tracking-tight text-[#C3E4FF] hover:text-[#A9D6F5] transition-colors"
            >
              My Series
            </Link>
            <span className="hidden sm:inline-block h-3.5 w-px bg-[#2C3342]" aria-hidden="true" />
            <span className="hidden sm:inline text-[11px] font-medium uppercase tracking-[0.2em] text-[#829BB2]">
              Cinema &amp; TV Archive
            </span>
          </div>

          <div className="flex items-center gap-6">
            {!showHero && (
              <Link
                to="/"
                className="text-xs font-medium uppercase tracking-wider text-[#A9D6F5] hover:text-[#C3E4FF] transition-colors"
              >
                Collection
              </Link>
            )}
            <span className="hidden md:inline text-xs font-medium tracking-wide text-[#829BB2]">
              {stats.total} {stats.total === 1 ? 'Title' : 'Titles'} Logged
            </span>
            <button
              type="button"
              onClick={onOpenAddModal}
              className="bg-[#B83B3E] hover:bg-[#9E2F32] text-[#FAF8F5] text-xs uppercase tracking-wider font-semibold px-4 py-2 rounded-sm transition-colors cursor-pointer"
            >
              + Add Series
            </button>
          </div>
        </div>
      </div>

      {/* Editorial Hero & Screening Ledger (Collection Home Page only) */}
      {showHero && (
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-9 sm:py-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="max-w-2xl">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#D45559] font-semibold mb-3">
            Personal Watchlist
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#C3E4FF] leading-[1.12]">
            Every series worth remembering, curated in one place.
          </h1>
          <p className="mt-3 text-sm sm:text-base font-normal text-[#A9D6F5] max-w-xl leading-relaxed">
            Track what you are watching, rate completed seasons, and keep a personal shelf of favorites.
          </p>
        </div>

        {/* Minimal Typographic Stats Strip */}
        <dl className="grid grid-cols-4 gap-5 sm:gap-7 border-t lg:border-t-0 pt-5 lg:pt-0 border-[#232936] shrink-0">
          <div>
            <dt className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#829BB2]">
              Total
            </dt>
            <dd className="mt-1 text-2xl sm:text-3xl font-bold text-[#C3E4FF]">
              {stats.total}
            </dd>
          </div>
          <div className="border-l border-[#232936] pl-5 sm:pl-7">
            <dt className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#829BB2]">
              Watching
            </dt>
            <dd className="mt-1 text-2xl sm:text-3xl font-bold text-[#C3E4FF]">
              {stats.watching}
            </dd>
          </div>
          <div className="border-l border-[#232936] pl-5 sm:pl-7">
            <dt className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#829BB2]">
              Watched
            </dt>
            <dd className="mt-1 text-2xl sm:text-3xl font-bold text-[#C3E4FF]">
              {stats.watched}
            </dd>
          </div>
          <div className="border-l border-[#232936] pl-5 sm:pl-7">
            <dt className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#829BB2]">
              Favorites
            </dt>
            <dd className="mt-1 text-2xl sm:text-3xl font-bold text-[#D45559]">
              {stats.favorites}
            </dd>
          </div>
        </dl>
      </div>
      )}
    </header>
  );
}
