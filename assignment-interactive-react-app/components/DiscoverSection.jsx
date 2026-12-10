import React, { useState, useEffect } from 'react';

const TVMAZE_SEARCH_URL = 'https://api.tvmaze.com/search/shows?q=';

/**
 * Strips HTML tags from TVMaze summary strings safely without dangerouslySetInnerHTML.
 */
function stripHtml(html) {
  if (!html) return '';
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * TVMaze API discovery panel.
 * Lets users search real TV shows, view posters/genres/summaries, and add them to their collection.
 */
export default function DiscoverSection({
  isShowInCollection,
  onAddShow,
}) {
  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  // Debounce typing so we don't fire an API call on every single keystroke
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setActiveQuery(searchInput.trim());
    }, 400);

    return () => clearTimeout(timeoutId);
  }, [searchInput]);

  // fetch matching shows from TVMaze whenever activeQuery or retryCount changes
  useEffect(() =>
  if (!activeQuery) {
    setResults([]);
    setError(null);
    setIsLoading(false);
    return;
  }

    const controller = new AbortController();

    async function searchTvMaze() {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(
          `${TVMAZE_SEARCH_URL}${encodeURIComponent(activeQuery)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`TVMaze returned HTTP ${response.status}`);
        }

        const data = await response.json();
        const normalizedShows = Array.isArray(data)
          ? data.map((entry) => entry.show).filter(Boolean)
          : [];

        setResults(normalizedShows);
      } catch (err) {
        // Ignore intentional cancellations from AbortController
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load shows from TVMaze.');
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    searchTvMaze();

    // Cleanup aborts any in-flight request if query changes or component unmounts
    return () => controller.abort();
  }, [activeQuery, retryCount]);

  function handleSubmit(e) {
    e.preventDefault();
    setActiveQuery(searchInput.trim());
  }

  function handleClear() {
    setSearchInput('');
    setActiveQuery('');
    setResults([]);
    setError(null);
  }

  return (
    <section
      aria-label="Discover shows from TVMaze"
      className="mb-10 pb-8 border-b border-[#232936]"
    >
      {/* Search Bar Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#D45559] font-semibold mb-1">
            TVMaze Catalog
          </p>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#C3E4FF]">
            Discover &amp; Add Series
          </h2>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto"
        >
          <div className="relative flex-1 sm:w-80">
            <label htmlFor="tvmaze-search" className="sr-only">
              Search TVMaze catalog
            </label>
            <input
              id="tvmaze-search"
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search TVMaze (e.g. Dark, Sopranos, Fargo)..."
              className="w-full bg-[#171B24] border border-[#2A3140] rounded-sm px-3.5 py-2 pr-14 text-sm text-[#A9D6F5] placeholder:text-[#829BB2]/70 focus:outline-none focus:border-[#C94A4E]"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClear}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium uppercase tracking-wider text-[#829BB2] hover:text-[#C3E4FF] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <button
            type="submit"
            className="bg-[#B83B3E] hover:bg-[#9E2F32] text-[#FAF8F5] text-xs uppercase tracking-wider font-semibold px-4 py-2.5 rounded-sm transition-colors cursor-pointer shrink-0"
          >
            Search Catalog
          </button>
        </form>
      </div>

      {/* Results Area (only shown when a search query is active) */}
      {activeQuery && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4 text-xs text-[#829BB2]">
            <span>
              Catalog results for{' '}
              <strong className="text-[#C3E4FF] font-semibold">
                &ldquo;{activeQuery}&rdquo;
              </strong>
            </span>
            {!isLoading && !error && (
              <span className="font-medium">
                {results.length} {results.length === 1 ? 'match' : 'matches'}
              </span>
            )}
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" aria-live="polite">
              {[1, 2].map((placeholder) => (
                <div
                  key={placeholder}
                  className="bg-[#161A23] border border-[#262C3A] rounded-sm p-4 flex gap-4 animate-pulse"
                >
                  <div className="w-24 aspect-[2/3] bg-[#202634] rounded-sm shrink-0" />
                  <div className="flex-1 space-y-2.5 py-1">
                    <div className="h-4 bg-[#202634] rounded-sm w-2/3" />
                    <div className="h-3 bg-[#202634] rounded-sm w-1/3" />
                    <div className="h-3 bg-[#202634] rounded-sm w-full mt-3" />
                    <div className="h-3 bg-[#202634] rounded-sm w-5/6" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {!isLoading && error && (
            <div
              role="alert"
              className="bg-[#2B171B] border border-[#6E2A30] rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-semibold text-[#F2B8BC]">
                  Could not fetch TVMaze results
                </p>
                <p className="text-xs text-[#D99B9F] mt-0.5">{error}</p>
              </div>
              <button
                type="button"
                onClick={() => setRetryCount((prev) => prev + 1)}
                className="px-3.5 py-1.5 text-xs uppercase tracking-wider font-semibold bg-[#B83B3E] hover:bg-[#9E2F32] text-[#FAF8F5] rounded-sm transition-colors cursor-pointer self-start sm:self-auto"
              >
                Retry
              </button>
            </div>
          )}

          {/* Empty Results State */}
          {!isLoading && !error && results.length === 0 && (
            <div className="bg-[#161A23] border border-[#262C3A] rounded-sm p-6 text-center">
              <p className="text-sm font-medium text-[#A9D6F5]">
                No shows found on TVMaze matching &ldquo;{activeQuery}&rdquo;.
              </p>
              <p className="text-xs text-[#829BB2] mt-1">
                Try another title or add the show manually using &ldquo;+ Add Series&rdquo;.
              </p>
            </div>
          )}

          {/* Search Results List */}
          {!isLoading && !error && results.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {results.slice(0, 8).map((show) => {
                const alreadyAdded = isShowInCollection(show);
                const poster = show.image?.medium || show.image?.original || '';
                const genresText =
                  show.genres && show.genres.length > 0
                    ? show.genres.join(', ')
                    : 'Uncategorized';
                const cleanSummary =
                  stripHtml(show.summary) || 'No summary available for this series.';

                return (
                  <article
                    key={show.id}
                    className="bg-[#161A23] border border-[#262C3A] hover:border-[#3A4357] rounded-sm p-4 flex gap-4 transition-colors"
                  >
                    {/* Poster Thumbnail */}
                    <div className="w-24 sm:w-28 aspect-[2/3] bg-[#11141B] border border-[#262C3A] rounded-sm overflow-hidden shrink-0">
                      {poster ? (
                        <img
                          src={poster}
                          alt={`${show.name} poster`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full p-2 flex items-end bg-[#171B24]">
                          <span className="text-[10px] font-medium uppercase tracking-wider text-[#829BB2]">
                            No Poster
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Show Info & Add Action */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-lg font-semibold tracking-tight text-[#C3E4FF] leading-snug">
                            {show.name}
                          </h3>
                          {show.rating?.average && (
                            <span className="text-xs font-semibold text-[#D45559] shrink-0">
                              {Number(show.rating.average).toFixed(1)}
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-[#829BB2]">
                          {genresText}
                        </p>

                        <p className="mt-2 text-xs font-normal text-[#A9D6F5] leading-relaxed line-clamp-3">
                          {cleanSummary}
                        </p>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-[#202634] flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-[#829BB2]">
                          {show.premiered ? show.premiered.slice(0, 4) : 'Series'}
                        </span>

                        {alreadyAdded ? (
                          <span className="px-3 py-1 text-[11px] uppercase tracking-wider font-medium border border-[#2E3545] text-[#829BB2] bg-[#11141B] rounded-sm">
                            In Collection
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onAddShow(show)}
                            className="px-3 py-1.5 text-[11px] uppercase tracking-wider font-semibold bg-[#B83B3E] hover:bg-[#9E2F32] text-[#FAF8F5] rounded-sm transition-colors cursor-pointer"
                          >
                            + Add to Collection
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
