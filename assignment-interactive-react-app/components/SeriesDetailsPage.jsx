import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';

/**
 * Full-page series details view (/series/:id).
 * Displays a large poster, metadata, summary, and the independent Episode Tracker.
 */
export default function SeriesDetailsPage({
  shows,
  onUpdateProgress,
  onUpdateReview,
  onToggleFavorite,
  onEdit,
  onDelete,
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [personalRating, setPersonalRating] = useState('');
  const [review, setReview] = useState('');
  const [favoriteCharacter, setFavoriteCharacter] = useState('');
  const decodedId = id ? decodeURIComponent(id) : '';
  const show = shows.find((item) => String(item.id) === decodedId);
  // Scroll to top when opening a series page and reset local UI state
  useEffect(() => {
    window.scrollTo(0, 0);
    setImageError(false);
    setConfirmingDelete(false);
  }, [decodedId, show?.posterUrl]);

  // Load saved personal review when opening a series
  useEffect(() => {
    setPersonalRating(show?.personalRating ?? '');
    setReview(show?.review ?? '');
    setFavoriteCharacter(show?.favoriteCharacter ?? '');
  }, [show?.id]);

  if (!show) {
    return (
      <section className="max-w-3xl mx-auto py-12">
        <div className="bg-[#161A23] border border-[#262C3A] rounded-sm p-10 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D45559] mb-2">
            Not Found
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#C3E4FF]">
            Series not found in your collection
          </h1>
          <p className="mt-3 text-sm text-[#829BB2] max-w-md mx-auto">
            This entry may have been removed or the URL does not match a saved series.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-xs uppercase tracking-wider font-semibold bg-[#B83B3E] hover:bg-[#9E2F32] text-[#FAF8F5] rounded-sm transition-colors"
          >
            Back to Collection
          </Link>
        </div>
      </section>
    );
  }

  const currentSeason = Math.max(1, Number(show.currentSeason) || 1);
  const currentEpisode = Math.max(1, Number(show.currentEpisode) || 1);

  const seasonCount = Math.max(20, currentSeason);
  const episodeCount = Math.max(30, currentEpisode);
  const seasonOptions = Array.from({ length: seasonCount }, (_, i) => i + 1);
  const episodeOptions = Array.from({ length: episodeCount }, (_, i) => i + 1);

  const trackSteps = Math.max(10, Math.min(24, currentEpisode));
  const hasValidPoster = Boolean(show.posterUrl && !imageError);

  function handleSaveReview() {
    onUpdateReview(
      show.id,
      personalRating === '' ? '' : Number(personalRating),
      review,
      favoriteCharacter
    );
  }

  function handleConfirmDelete() {
    onDelete(show.id);
    navigate('/');
  }

  return (
    <article aria-labelledby="series-page-title">
      {/* Top Action Bar: Back to Collection + Quick Management */}
      <div className="mb-8 pb-5 border-b border-[#232936] flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-[#2E3545] bg-[#161A23] text-[#A9D6F5] hover:text-[#C3E4FF] hover:border-[#4B5568] rounded-sm transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="w-3.5 h-3.5"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 19.5 8.25 12l7.5-7.5"
            />
          </svg>
          Back to Collection
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onToggleFavorite(show.id)}
            aria-pressed={show.isFavorite}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-sm border transition-colors cursor-pointer ${show.isFavorite
              ? 'bg-[#B83B3E] text-[#FAF8F5] border-[#B83B3E]'
              : 'bg-[#161A23] text-[#A9D6F5] border-[#2E3545] hover:text-[#C3E4FF] hover:border-[#4B5568]'
              }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill={show.isFavorite ? 'currentColor' : 'none'}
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
            {show.isFavorite ? 'Favorited' : 'Favorite'}
          </button>

          <button
            type="button"
            onClick={() => onEdit(show)}
            className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-[#2E3545] bg-[#161A23] text-[#A9D6F5] hover:text-[#C3E4FF] hover:border-[#4B5568] rounded-sm transition-colors cursor-pointer"
          >
            Edit Series
          </button>

          {confirmingDelete ? (
            <div className="inline-flex items-center gap-2 px-3 py-2 border border-[#6E2A30] bg-[#2B171B] rounded-sm text-xs">
              <span className="text-[#F2B8BC] font-medium">Delete?</span>
              <button
                type="button"
                onClick={handleConfirmDelete}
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
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-[#2E3545] bg-[#161A23] text-[#829BB2] hover:text-[#D45559] hover:border-[#6E2A30] rounded-sm transition-colors cursor-pointer"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Main Two-Column Details Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Large Poster Column */}
        <div className="lg:col-span-4 max-w-sm w-full mx-auto lg:mx-0">
          <div className="aspect-[2/3] w-full overflow-hidden bg-[#181C25] border border-[#262C3A] rounded-sm">
            {hasValidPoster ? (
              <img
                src={show.posterUrl}
                alt={`${show.title} poster`}
                onError={() => setImageError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full p-6 flex flex-col justify-between bg-[#171B24]">
                <div className="h-full border border-[#2A3140] p-5 flex flex-col justify-between">
                  <div className="pt-4">
                    <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#829BB2]">
                      {show.genre || 'TV Series'}
                    </span>
                    <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#C3E4FF] leading-snug break-words">
                      {show.title}
                    </h2>
                  </div>
                  <span className="border-t border-[#262C3A] pt-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[#829BB2]">
                    No Poster Provided
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Details & Episode Tracker Column */}
        <div className="lg:col-span-8">
          {/* Status & Personal Rating Strip */}
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] bg-[#161A23] border border-[#2A3140] text-[#A9D6F5] rounded-sm">
              {show.status}
            </span>

            {show.rating !== '' &&
              show.rating !== null &&
              show.rating !== undefined && (
                <span className="text-sm font-semibold text-[#D45559]">
                  Personal Rating: {Number(show.rating).toFixed(1)} / 10
                </span>
              )}
          </div>

          {/* Series Title */}
          <h1
            id="series-page-title"
            className="text-3xl sm:text-5xl font-bold tracking-tight text-[#C3E4FF] leading-[1.12]"
          >
            {show.title}
          </h1>

          {/* Genres */}
          <p className="mt-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#829BB2]">
            {show.genre || 'Uncategorized'}
          </p>

          {/* Summary */}
          <div className="mt-6 pt-6 border-t border-[#232936]">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#829BB2] mb-2">
              Synopsis
            </h2>
            <p className="text-sm sm:text-base font-normal text-[#A9D6F5] leading-relaxed max-w-2xl">
              {show.summary
                ? show.summary
                : 'No synopsis added for this series yet.'}
            </p>
          </div>

          {/* Episode Tracker Section */}
          <section
            aria-label="Episode Tracker"
            className="mt-8 bg-[#161A23] border border-[#262C3A] rounded-sm p-6 sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D45559]">
                  Episode Tracker
                </p>
                <h2 className="mt-1 text-lg sm:text-xl font-semibold text-[#C3E4FF]">
                  Season {currentSeason} · Episode {currentEpisode}
                </h2>
              </div>

              <span className="text-xs font-medium text-[#829BB2]">
                Saved automatically
              </span>
            </div>

            {/* Visual Watching Progress Bar */}
            <div className="mb-6">
              <div
                className="flex gap-1.5"
                aria-label={`Watching progress: Season ${currentSeason}, Episode ${currentEpisode}`}
              >
                {Array.from({ length: trackSteps }, (_, idx) => {
                  const epNum = idx + 1;
                  const isReached = epNum <= currentEpisode;
                  return (
                    <div
                      key={epNum}
                      className={`h-2 flex-1 rounded-sm transition-colors ${isReached ? 'bg-[#B83B3E]' : 'bg-[#232936]'
                        }`}
                    />
                  );
                })}
              </div>
              <p className="mt-2.5 text-xs text-[#829BB2]">
                Current watching progress:{' '}
                <span className="text-[#A9D6F5] font-semibold">
                  Season {currentSeason}, Episode {currentEpisode}
                </span>
              </p>
            </div>

            {/* Season & Episode Selectors + Quick Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <div>
                <label
                  htmlFor="page-tracker-season"
                  className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#829BB2] mb-1.5"
                >
                  Current Season
                </label>
                <select
                  id="page-tracker-season"
                  value={currentSeason}
                  onChange={(e) =>
                    onUpdateProgress(
                      show.id,
                      Number(e.target.value),
                      currentEpisode
                    )
                  }
                  className="w-full bg-[#11141B] border border-[#2A3140] rounded-sm px-3.5 py-2.5 text-sm font-medium text-[#A9D6F5] focus:outline-none focus:border-[#C94A4E]"
                >
                  {seasonOptions.map((seasonNum) => (
                    <option key={seasonNum} value={seasonNum}>
                      Season {seasonNum}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="page-tracker-episode"
                  className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#829BB2] mb-1.5"
                >
                  Current Episode
                </label>
                <select
                  id="page-tracker-episode"
                  value={currentEpisode}
                  onChange={(e) =>
                    onUpdateProgress(
                      show.id,
                      currentSeason,
                      Number(e.target.value)
                    )
                  }
                  className="w-full bg-[#11141B] border border-[#2A3140] rounded-sm px-3.5 py-2.5 text-sm font-medium text-[#A9D6F5] focus:outline-none focus:border-[#C94A4E]"
                >
                  {episodeOptions.map((episodeNum) => (
                    <option key={episodeNum} value={episodeNum}>
                      Episode {episodeNum}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                disabled={currentEpisode <= 1}
                onClick={() =>
                  onUpdateProgress(
                    show.id,
                    currentSeason,
                    currentEpisode - 1
                  )
                }
                className="flex-1 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border border-[#2E3545] bg-[#11141B] text-[#A9D6F5] hover:text-[#C3E4FF] hover:border-[#4B5568] disabled:opacity-40 disabled:cursor-not-allowed rounded-sm transition-colors cursor-pointer"
              >
                - Decrease Episode
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateProgress(
                    show.id,
                    currentSeason,
                    currentEpisode + 1
                  )
                }
                className="flex-1 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#B83B3E] hover:bg-[#9E2F32] text-[#FAF8F5] rounded-sm transition-colors cursor-pointer"
              >
                + Next Episode
              </button>
            </div>
          </section>
          {/* Personal Review Section */}
          <section className="mt-8 bg-[#161A23] border border-[#262C3A] rounded-sm p-6 sm:p-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D45559]">
              Your Opinion
            </p>
            <h2 className="mt-1 text-xl font-semibold text-[#C3E4FF]">
              My Review
            </h2>

            <div className="mt-5">
              <label className="block text-xs text-[#829BB2] mb-2">
                Your Rating (1–10)
              </label>
              <select
                value={personalRating}
                onChange={(e) => setPersonalRating(e.target.value)}
                className="w-full bg-[#11141B] border border-[#2A3140] rounded-sm px-3 py-2.5 text-[#A9D6F5]"
              >
                <option value="">Choose a rating</option>
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>{n} / 10</option>
                ))}
              </select>
            </div>

            <div className="mt-4">
              <label className="block text-xs text-[#829BB2] mb-2">
                Favorite Character
              </label>
              <input
                value={favoriteCharacter}
                onChange={(e) => setFavoriteCharacter(e.target.value)}
                placeholder="Who is your favorite character?"
                className="w-full bg-[#11141B] border border-[#2A3140] rounded-sm px-3 py-2.5 text-[#A9D6F5]"
              />
            </div>

            <div className="mt-4">
              <label className="block text-xs text-[#829BB2] mb-2">
                Your Review
              </label>
              <textarea
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Write your thoughts about this series..."
                rows={4}
                className="w-full bg-[#11141B] border border-[#2A3140] rounded-sm px-3 py-3 text-[#A9D6F5]"
              />
            </div>

            <button
              type="button"
              onClick={handleSaveReview}
              className="mt-5 px-5 py-3 bg-[#B83B3E] hover:bg-[#9E2F32] text-white text-xs font-semibold uppercase tracking-wider rounded-sm"
            >
              Save Review
            </button>
          </section>
        </div>
      </div>
    </article>
  );
}
