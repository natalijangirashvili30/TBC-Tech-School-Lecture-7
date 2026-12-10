import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import FilterBar from './components/FilterBar.jsx';
import ShowGrid from './components/ShowGrid.jsx';
import ShowFormModal from './components/ShowFormModal.jsx';
import SeriesDetailsPage from './components/SeriesDetailsPage.jsx';
import DiscoverSection from './components/DiscoverSection.jsx';

const STORAGE_KEY = 'my_series_collection_v1';

// Starter entries shown only on first visit before any localStorage data exists
const INITIAL_SHOWS = [
  {
    id: 'starter-1',
    title: 'Severance',
    posterUrl: '/posters/severance.svg',
    genre: 'Sci-Fi, Mystery',
    rating: 9.0,
    status: 'Watching',
    isFavorite: true,
    currentSeason: 2,
    currentEpisode: 4,
    summary:
      'Mark leads a team of office workers whose memories have been surgically divided between their work and personal lives.',
  },
  {
    id: 'starter-2',
    title: 'Breaking Bad',
    posterUrl: '/posters/breaking-bad.svg',
    genre: 'Drama, Crime',
    rating: 9.5,
    status: 'Watched',
    isFavorite: true,
    currentSeason: 5,
    currentEpisode: 16,
    summary:
      'A chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing methamphetamine to secure his family’s future.',
  },
  {
    id: 'starter-3',
    title: 'The Bear',
    posterUrl: '/posters/the-bear.svg',
    genre: 'Drama, Comedy',
    rating: 8.5,
    status: 'Watching',
    isFavorite: false,
    currentSeason: 3,
    currentEpisode: 2,
    summary:
      'A young chef from the fine dining world returns to Chicago to run his family’s chaotic sandwich shop.',
  },
  {
    id: 'starter-4',
    title: 'Fleabag',
    posterUrl: '/posters/fleabag.svg',
    genre: 'Comedy, Drama',
    rating: '',
    status: 'Want to Watch',
    isFavorite: false,
    currentSeason: 1,
    currentEpisode: 1,
    summary:
      'A dry-witted woman navigates modern life, grief, and family relationships in London while keeping everyone at arm’s length.',
  },
];

/**
 * Strips HTML tags from TVMaze summary text safely.
 */
function stripHtml(html) {
  if (!html) return '';
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Loads saved shows from localStorage safely.
 * Returns INITIAL_SHOWS only if the user has never saved a collection yet.
 */
function loadSavedShows() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      return INITIAL_SHOWS;
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : INITIAL_SHOWS;
  } catch (err) {
    console.error('Failed to read from localStorage:', err);
    return INITIAL_SHOWS;
  }
}

/**
 * Root component for "My Series" — Personal TV Journal.
 * Manages collection state, localStorage persistence, filters, TVMaze discovery, and the add/edit modal.
 */
export default function App() {
  // 1. Collection state (lazy-initialized from localStorage)
  const [shows, setShows] = useState(loadSavedShows);

  // 2. Filter & search states
  const [statusFilter, setStatusFilter] = useState('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('default');

  // 3. Add / Edit modal state & current router location
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShow, setEditingShow] = useState(null);
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  // Persist every collection change to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(shows));
    } catch (err) {
      console.error('Failed to save to localStorage:', err);
    }
  }, [shows]);

  // Open modal for adding a new show
  function handleOpenAddModal() {
    setEditingShow(null);
    setIsModalOpen(true);
  }

  // Open modal pre-filled with an existing show
  function handleOpenEditModal(show) {
    setEditingShow(show);
    setIsModalOpen(true);
  }

  function handleCloseModal() {
    setIsModalOpen(false);
    setEditingShow(null);
  }

  // Check whether a TVMaze show is already saved (by tvmazeId or case-insensitive title)
  function isShowInCollection(tvMazeShow) {
    const normalizedTitle = tvMazeShow.name?.trim().toLowerCase() || '';
    return shows.some(
      (item) =>
        (item.tvmazeId && item.tvmazeId === tvMazeShow.id) ||
        item.title.trim().toLowerCase() === normalizedTitle
    );
  }

  // Check whether a manual title duplicates an existing entry (excluding the show being edited)
  function isDuplicateTitle(title, editingId = null) {
    const normalizedTitle = title.trim().toLowerCase();
    return shows.some(
      (item) =>
        item.id !== editingId &&
        item.title.trim().toLowerCase() === normalizedTitle
    );
  }

  // Add a discovered TVMaze show to the personal collection (preventing duplicates)
  function handleAddFromTvMaze(tvMazeShow) {
    if (isShowInCollection(tvMazeShow)) {
      return;
    }

    const newShow = {
      id: `tvmaze-${tvMazeShow.id}-${Date.now()}`,
      tvmazeId: tvMazeShow.id,
      title: tvMazeShow.name,
      posterUrl: tvMazeShow.image?.original || tvMazeShow.image?.medium || '',
      genre:
        tvMazeShow.genres && tvMazeShow.genres.length > 0
          ? tvMazeShow.genres.join(', ')
          : '',
      rating: '',
      status: 'Want to Watch',
      isFavorite: false,
      currentSeason: 1,
      currentEpisode: 1,
      summary: stripHtml(tvMazeShow.summary),
    };

    setShows((prev) => [newShow, ...prev]);
  }

  // Create or update a show entry
  function handleSaveShow(formValues) {
    if (editingShow) {
      setShows((prev) =>
        prev.map((item) =>
          item.id === editingShow.id ? { ...item, ...formValues } : item
        )
      );
    } else {
      if (isDuplicateTitle(formValues.title)) {
        return;
      }
      const newShow = {
        id: `show-${Date.now()}`,
        ...formValues,
        isFavorite: false,
        currentSeason: 1,
        currentEpisode: 1,
        summary: '',
      };
      setShows((prev) => [newShow, ...prev]);
    }

    handleCloseModal();
  }

  // Delete a show by ID
  function handleDeleteShow(id) {
    setShows((prev) => prev.filter((item) => item.id !== id));
  }

  // Update season and episode progress for an individual series
  function handleUpdateProgress(id, nextSeason, nextEpisode) {
    const safeSeason = Math.max(1, Number(nextSeason) || 1);
    const safeEpisode = Math.max(1, Number(nextEpisode) || 1);

    setShows((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
            ...item,
            currentSeason: safeSeason,
            currentEpisode: safeEpisode,
          }
          : item
      )
    );
  }

  // Toggle favorite status on a show card

  // Update personal rating and review for an individual series
  function handleUpdateReview(id, personalRating, review, favoriteCharacter) {
    setShows((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, personalRating, review, favoriteCharacter }
          : item
      )
    );
  }
  function handleToggleFavorite(id) {
    setShows((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      )
    );
  }

  function handleResetFilters() {
    setStatusFilter('All');
    setFavoritesOnly(false);
    setSearchQuery('');
  }

  // Derived counts for Header and FilterBar
  const stats = {
    total: shows.length,
    watching: shows.filter((s) => s.status === 'Watching').length,
    watched: shows.filter((s) => s.status === 'Watched').length,
    wantToWatch: shows.filter((s) => s.status === 'Want to Watch').length,
    favorites: shows.filter((s) => s.isFavorite).length,
  };

  const statusCounts = {
    All: stats.total,
    Watching: stats.watching,
    'Want to Watch': stats.wantToWatch,
    Watched: stats.watched,
  };

  // Apply status, favorites, and search filters
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredShows = shows.filter((show) => {
    const matchesStatus =
      statusFilter === 'All' || show.status === statusFilter;
    const matchesFavorite = !favoritesOnly || show.isFavorite;
    const matchesQuery =
      !normalizedQuery ||
      show.title.toLowerCase().includes(normalizedQuery) ||
      (show.genre && show.genre.toLowerCase().includes(normalizedQuery));

    return matchesStatus && matchesFavorite && matchesQuery;
  });

  const visibleShows = [...filteredShows].sort((a, b) => {
    if (sortOrder === 'title') {
      return a.title.localeCompare(b.title);
    }
    if (sortOrder === 'rating') {
      return (Number(b.rating) || 0) - (Number(a.rating) || 0);
    }
    return 0;
  });

  return (
    <div className="min-h-screen bg-[#11141B] text-[#A9D6F5] font-sans flex flex-col">
      <Header
        stats={stats}
        onOpenAddModal={handleOpenAddModal}
        showHero={isHomePage}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 py-8 sm:py-10">
        <Routes>
          <Route
            path="/"
            element={
              <>
                <DiscoverSection
                  isShowInCollection={isShowInCollection}
                  onAddShow={handleAddFromTvMaze}
                />
                <div className="flex justify-end mb-4">
                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="bg-[#161A23] border border-[#262C3A] text-[#A9D6F5] px-4 py-2 text-sm rounded-sm"
                  >
                    <option value="default">Default order</option>
                    <option value="title">Sort by title</option>
                    <option value="rating">Sort by rating</option>
                  </select>
                </div>
                <FilterBar
                  statusFilter={statusFilter}
                  onStatusChange={setStatusFilter}
                  favoritesOnly={favoritesOnly}
                  onToggleFavoritesOnly={() => setFavoritesOnly((prev) => !prev)}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  statusCounts={statusCounts}
                />

                {/* Section Heading */}
                <div className="flex items-baseline justify-between mb-7">
                  <div className="flex items-baseline gap-3">
                    <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#C3E4FF]">
                      {favoritesOnly ? 'Favorite Series' : 'Screening Collection'}
                    </h2>
                    {statusFilter !== 'All' && (
                      <span className="text-xs font-medium uppercase tracking-widest text-[#D45559]">
                        / {statusFilter}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium tracking-wide text-[#829BB2]">
                    {visibleShows.length} of {shows.length} series
                  </span>
                </div>

                <ShowGrid
                  shows={visibleShows}
                  totalSavedCount={shows.length}
                  onEdit={handleOpenEditModal}
                  onDelete={handleDeleteShow}
                  onToggleFavorite={handleToggleFavorite}
                  onResetFilters={handleResetFilters}
                  onOpenAddModal={handleOpenAddModal}
                />
              </>
            }
          />

          <Route
            path="/series/:id"
            element={
              <SeriesDetailsPage
                shows={shows}
                onUpdateProgress={handleUpdateProgress}
                onUpdateReview={handleUpdateReview}
                onToggleFavorite={handleToggleFavorite}
                onEdit={handleOpenEditModal}
                onDelete={handleDeleteShow}
              />
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="border-t border-[#232936] mt-14">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#829BB2]">
          <p className="font-semibold tracking-wide text-[#A9D6F5]">
            My Series — Personal Cinema &amp; TV Log
          </p>
          <p>Stored locally in your browser · Powered by TVMaze API</p>
        </div>
      </footer>

      <ShowFormModal
        isOpen={isModalOpen}
        editingShow={editingShow}
        onClose={handleCloseModal}
        onSave={handleSaveShow}
        isDuplicateTitle={isDuplicateTitle}
      />
    </div>
  );
}
