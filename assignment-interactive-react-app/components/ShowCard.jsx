import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

/**
 * Displays a single TV series with its poster as the primary visual focus.
 * Clicking the poster or title navigates to the dedicated /series/:id details page.
 */
export default function ShowCard({
  show,
  onEdit,
  onDelete,
  onToggleFavorite,
}) {
  const [imageError, setImageError] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [showQuickDetails, setShowQuickDetails] = useState(false);

  // Reset imageError whenever the poster URL is edited
  useEffect(() => {
    setImageError(false);
  }, [show.posterUrl]);

  const hasValidPoster = Boolean(show.posterUrl && !imageError);
  const season = show.currentSeason ?? 1;
  const episode = show.currentEpisode ?? 1;
  const detailsUrl = `/series/${encodeURIComponent(show.id)}`;

  return (
    <article className="group flex flex-col">
      {/* Large Poster Frame (2:3 aspect ratio) */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#181C25] border border-[#262C3A] group-hover:border-[#495266] rounded-sm transition-colors duration-300">
        <Link
          to={detailsUrl}
          aria-label={`View details and episode tracker for ${show.title}`}
          className="block w-full h-full focus:outline-none"
        >
          {hasValidPoster ? (
            <img
              src={show.posterUrl}
              alt={`${show.title} poster`}
              onError={() => setImageError(true)}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            /* Editorial typographic fallback when no poster URL is provided or image fails */
            <div className="w-full h-full p-5 flex flex-col justify-between bg-[#171B24]">
              <div className="h-full border border-[#2A3140] p-4 flex flex-col justify-between">
                <div className="pt-4">
                  <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#829BB2]">
                    {show.genre || 'TV Series'}
                  </span>
                  <h4 className="mt-2 text-2xl font-semibold tracking-tight text-[#C3E4FF] leading-snug break-words">
                    {show.title}
                  </h4>
                </div>
                <div className="border-t border-[#262C3A] pt-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#829BB2]">
                  No Poster Provided
                </div>
              </div>
            </div>
          )}
        </Link>

        {/* Restrained Favorite Toggle (Top Right) */}
        <button
          type="button"
          onClick={() => onToggleFavorite(show.id)}
          aria-label={
            show.isFavorite ? 'Remove from favorites' : 'Mark as favorite'
          }
          aria-pressed={show.isFavorite}
          className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-sm border transition-colors cursor-pointer ${show.isFavorite
            ? 'bg-[#B83B3E] text-[#FAF8F5] border-[#B83B3E]'
            : 'bg-[#11141B] text-[#829BB2] border-[#2E3545] opacity-90 group-hover:opacity-100 hover:text-[#C3E4FF] hover:border-[#4B5568]'
            }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={show.isFavorite ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.8"
            className="w-4 h-4"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
            />
          </svg>
        </button>
      </div>

      {/* Editorial Metadata Below Poster */}
      <div className="pt-3.5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#829BB2]">
              {show.status} · S{season} E{episode}
            </span>
            {show.rating !== '' &&
              show.rating !== null &&
              show.rating !== undefined && (
                <span className="text-xs font-semibold text-[#D45559] shrink-0">
                  {Number(show.rating).toFixed(1)} / 10
                </span>
              )}
          </div>

          <h3 className="text-lg font-semibold tracking-tight text-[#C3E4FF] leading-snug">
            <Link
              to={detailsUrl}
              className="hover:text-[#A9D6F5] transition-colors"
            >
              {show.title}
            </Link>
          </h3>

          <p className="mt-1 text-xs font-normal text-[#829BB2]">
            {show.genre || 'Uncategorized'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowQuickDetails(true)}
          className="mt-3 text-xs font-semibold text-[#D45559] hover:text-[#C3E4FF] transition-colors cursor-pointer"
        >
          Quick Details →
        </button>
        {/* Subtle Actions Row */}
        <div className="mt-3.5 pt-2.5 border-t border-[#202634] flex items-center justify-between text-xs">
          {confirmingDelete ? (
            <div className="w-full flex items-center justify-between">
              <span className="text-[#A9D6F5] font-medium">Remove entry?</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onDelete(show.id)}
                  className="text-[#D45559] font-semibold hover:underline cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="text-[#829BB2] hover:text-[#C3E4FF] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onEdit(show)}
                className="font-medium text-[#A9D6F5] hover:text-[#C3E4FF] transition-colors cursor-pointer"
              >
                Edit entry
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="font-medium text-[#829BB2] hover:text-[#D45559] transition-colors cursor-pointer"
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>
      {showQuickDetails && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setShowQuickDetails(false)}
        >
          <div
            className="w-full max-w-lg bg-[#161A23] border border-[#323A4B] p-6 rounded-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#D45559]">
                  Series Details
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-[#C3E4FF]">
                  {show.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowQuickDetails(false)}
                className="text-[#829BB2] hover:text-[#C3E4FF] text-xl"
                aria-label="Close details"
              >
                ×
              </button>
            </div>

            <div className="mt-5 space-y-3 text-sm text-[#A9D6F5]">
              <p>Genre: {show.genre || 'Not specified'}</p>
              <p>Status: {show.status || 'Not specified'}</p>
              <p>Rating: {show.rating || 'Not rated'}</p>
              <p>Current progress: Season {season}, Episode {episode}</p>
              {show.summary && (
                <p className="pt-3 border-t border-[#262C3A] text-[#829BB2] leading-relaxed">
                  {show.summary}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowQuickDetails(false)}
              className="mt-6 px-5 py-2 bg-[#B83B3E] text-white text-xs uppercase tracking-wider"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
