import React from 'react';
import ShowCard from './ShowCard.jsx';

/**
 * Responsive poster grid for the user's TV series collection.
 * Renders a cinema-themed empty state if no shows match the active filters or if the collection is empty.
 */
export default function ShowGrid({
  shows,
  totalSavedCount,
  onEdit,
  onDelete,
  onToggleFavorite,
  onResetFilters,
  onOpenAddModal,
}) {
  if (shows.length === 0) {
    const hasSavedShows = totalSavedCount > 0;

    return (
      <div className="bg-[#161A23] border border-[#262C3A] rounded-sm px-6 py-16 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D45559] mb-2">
          {hasSavedShows ? 'No Matches' : 'Empty Shelf'}
        </p>
        <h3 className="text-2xl font-semibold tracking-tight text-[#C3E4FF]">
          {hasSavedShows
            ? 'No series match your current filters'
            : 'Your series collection is empty'}
        </h3>
        <p className="mt-2.5 text-sm font-normal text-[#829BB2] max-w-md mx-auto leading-relaxed">
          {hasSavedShows
            ? 'Try switching status tabs, turning off the favorites filter, or clearing your search.'
            : 'Start building your personal watchlist by adding a series you are watching or plan to see.'}
        </p>

        <div className="mt-6">
          {hasSavedShows ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="px-4 py-2 text-xs uppercase tracking-wider font-semibold border border-[#323A4B] text-[#A9D6F5] hover:text-[#C3E4FF] hover:border-[#566178] rounded-sm transition-colors cursor-pointer"
            >
              Reset all filters
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAddModal}
              className="px-5 py-2.5 text-xs uppercase tracking-wider font-semibold bg-[#B83B3E] hover:bg-[#9E2F32] text-[#FAF8F5] rounded-sm transition-colors cursor-pointer"
            >
              Add your first series
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-11">
      {shows.map((show) => (
        <ShowCard
          key={show.id}
          show={show}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  );
}
