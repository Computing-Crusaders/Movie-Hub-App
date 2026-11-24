// AI-assisted - see AI-USAGE.md #8
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "./QuickView.css";

const PREVIEW_LENGTH = 280;

function shortOverview(text) {
  if (!text) return "No overview available.";
  return text.length > PREVIEW_LENGTH ? `${text.slice(0, PREVIEW_LENGTH).trimEnd()}...` : text;
}

// A dialog over a blurred, dimmed page with brief info and a link to the full detail page.
// Closes with the Close button, the Escape key, or a click on the dimmed background, and
// returns focus to whatever opened it.
function QuickView({ movie, isSaved, onAddToWatchlist, onClose }) {
  const closeButton = useRef(null);
  const dialog = useRef(null);

  useEffect(() => {
    const opener = document.activeElement;
    closeButton.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      if (opener && typeof opener.focus === "function") opener.focus();
    };
  }, []);

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      onClose();
      return;
    }
    // Keep Tab inside the dialog while it is open.
    if (event.key === "Tab" && dialog.current) {
      const focusable = dialog.current.querySelectorAll("a[href], button:not([disabled])");
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  const meta = [
    movie.year,
    movie.rating ? `★ ${movie.rating}/10` : null,
    movie.genres && movie.genres.length > 0 ? movie.genres.join(", ") : null,
  ]
    .filter(Boolean)
    .join(" • ");

  return (
    <div
      className="quick-view-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div
        className="quick-view"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        ref={dialog}
      >
        <img className="quick-view-poster" src={movie.poster} alt={`Poster for ${movie.title}`} />

        <div className="quick-view-info">
          <h2 id="quick-view-title">{movie.title}</h2>
          {meta && <p className="quick-view-meta">{meta}</p>}
          <p className="quick-view-overview">{shortOverview(movie.overview)}</p>

          <div className="quick-view-actions">
            <Link to={`/movie/${movie.id}`} className="quick-view-more" onClick={onClose}>
              View more info
            </Link>

            {onAddToWatchlist && (
              <button
                type="button"
                onClick={() => onAddToWatchlist(movie)}
                disabled={isSaved}
              >
                {isSaved ? "In your watchlist" : "Add to watchlist"}
              </button>
            )}

            <button type="button" ref={closeButton} onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default QuickView;
