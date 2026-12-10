import React, { useState, useEffect } from 'react';

const STATUS_CHOICES = ['Want to Watch', 'Watching', 'Watched'];

const EMPTY_FORM = {
  title: '',
  posterUrl: '',
  genre: '',
  rating: '',
  status: 'Want to Watch',
};

/**
 * Controlled modal form for adding a new TV series or editing an existing one.
 * Uses useEffect to pre-fill fields when editing and to handle the Escape key.
 */
export default function ShowFormModal({
  isOpen,
  editingShow,
  onClose,
  onSave,
  isDuplicateTitle,
}) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  // Sync form fields whenever the modal opens or switches between Add / Edit
  useEffect(() => {
    if (!isOpen) return;

    if (editingShow) {
      setFormData({
        title: editingShow.title || '',
        posterUrl: editingShow.posterUrl || '',
        genre: editingShow.genre || '',
        rating:
          editingShow.rating !== null && editingShow.rating !== undefined
            ? String(editingShow.rating)
            : '',
        status: editingShow.status || 'Want to Watch',
      });
    } else {
      setFormData(EMPTY_FORM);
    }

    setFormError('');
  }, [isOpen, editingShow]);

  // Close modal when user presses Escape (with cleanup on unmount/close)
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();

    const trimmedTitle = formData.title.trim();
    if (!trimmedTitle) {
      setFormError('Please enter a show title.');
      return;
    }

    if (isDuplicateTitle && isDuplicateTitle(trimmedTitle, editingShow?.id ?? null)) {
      setFormError('This series is already in your collection.');
      return;
    }

    let parsedRating = '';
    if (formData.rating.trim() !== '') {
      const numericRating = Number(formData.rating);
      if (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 10) {
        setFormError('Rating must be between 1 and 10.');
        return;
      }
      parsedRating = numericRating;
    }

    onSave({
      title: trimmedTitle,
      posterUrl: formData.posterUrl.trim(),
      genre: formData.genre.trim(),
      rating: parsedRating,
      status: formData.status,
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="show-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D12]/80 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#161A23] border border-[#2D3444] rounded-sm shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#232936] flex items-center justify-between bg-[#131720]">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#D45559] font-semibold">
              {editingShow ? 'Update Archive Entry' : 'New Archive Entry'}
            </p>
            <h2
              id="show-form-title"
              className="mt-0.5 text-xl font-semibold tracking-tight text-[#C3E4FF]"
            >
              {editingShow ? `Edit "${editingShow.title}"` : 'Add a TV Series'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="text-xs font-medium uppercase tracking-wider text-[#829BB2] hover:text-[#C3E4FF] px-2 py-1 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>

        {/* Controlled Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {formError && (
            <div className="p-3 bg-[#2B171B] border border-[#6E2A30] text-[#F2B8BC] text-xs font-medium rounded-sm">
              {formError}
            </div>
          )}

          {/* Show Title (Required) */}
          <div>
            <label
              htmlFor="show-title"
              className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#A9D6F5] mb-1.5"
            >
              Show Title <span className="text-[#D45559]">*</span>
            </label>
            <input
              id="show-title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. True Detective"
              className="w-full bg-[#10131A] border border-[#2A3140] rounded-sm px-3 py-2 text-sm text-[#A9D6F5] placeholder:text-[#829BB2]/70 focus:outline-none focus:border-[#C94A4E]"
              autoFocus
            />
          </div>

          {/* Poster Image URL (Optional) */}
          <div>
            <label
              htmlFor="show-poster"
              className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#A9D6F5] mb-1.5"
            >
              Poster Image URL{' '}
              <span className="font-normal normal-case tracking-normal text-[#829BB2]">
                (optional)
              </span>
            </label>
            <input
              id="show-poster"
              name="posterUrl"
              type="url"
              value={formData.posterUrl}
              onChange={handleChange}
              placeholder="https://example.com/poster.jpg"
              className="w-full bg-[#10131A] border border-[#2A3140] rounded-sm px-3 py-2 text-sm text-[#A9D6F5] placeholder:text-[#829BB2]/70 focus:outline-none focus:border-[#C94A4E]"
            />
          </div>

          {/* Genre & Rating Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="show-genre"
                className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#A9D6F5] mb-1.5"
              >
                Genre{' '}
                <span className="font-normal normal-case tracking-normal text-[#829BB2]">
                  (optional)
                </span>
              </label>
              <input
                id="show-genre"
                name="genre"
                type="text"
                value={formData.genre}
                onChange={handleChange}
                placeholder="e.g. Drama, Mystery"
                className="w-full bg-[#10131A] border border-[#2A3140] rounded-sm px-3 py-2 text-sm text-[#A9D6F5] placeholder:text-[#829BB2]/70 focus:outline-none focus:border-[#C94A4E]"
              />
            </div>

            <div>
              <label
                htmlFor="show-rating"
                className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#A9D6F5] mb-1.5"
              >
                Personal Rating (1–10){' '}
                <span className="font-normal normal-case tracking-normal text-[#829BB2]">
                  (optional)
                </span>
              </label>
              <input
                id="show-rating"
                name="rating"
                type="number"
                min="1"
                max="10"
                step="0.5"
                value={formData.rating}
                onChange={handleChange}
                placeholder="e.g. 8.5"
                className="w-full bg-[#10131A] border border-[#2A3140] rounded-sm px-3 py-2 text-sm text-[#A9D6F5] placeholder:text-[#829BB2]/70 focus:outline-none focus:border-[#C94A4E]"
              />
            </div>
          </div>

          {/* Status Select */}
          <div>
            <label
              htmlFor="show-status"
              className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#A9D6F5] mb-1.5"
            >
              Watch Status
            </label>
            <select
              id="show-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full bg-[#10131A] border border-[#2A3140] rounded-sm px-3 py-2 text-sm text-[#A9D6F5] focus:outline-none focus:border-[#C94A4E]"
            >
              {STATUS_CHOICES.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
            </select>
          </div>

          {/* Form Buttons */}
          <div className="pt-4 border-t border-[#232936] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs uppercase tracking-wider font-medium text-[#829BB2] hover:text-[#C3E4FF] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs uppercase tracking-wider font-semibold bg-[#B83B3E] hover:bg-[#9E2F32] text-[#FAF8F5] rounded-sm transition-colors cursor-pointer"
            >
              {editingShow ? 'Save Changes' : 'Add to Collection'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
