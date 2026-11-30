import { useEffect, useState } from "react";
import "./Recommendations.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const GENRES = [
  "All",
  "Action",
  "Adventure",
  "Comedy",
  "Drama",
  "Fantasy",
  "Horror",
  "Mystery",
  "Romance",
  "Sci-Fi",
  "Slice of Life",
  "Sports",
  "Supernatural",
  "Thriller",
];

function normalizeAnime(item) {
  const title =
    item.title?.english ||
    item.title?.romaji ||
    item.title?.native ||
    "Untitled anime";

  return {
    ...item,
    title,
    image: item.coverImage?.extraLarge || item.coverImage?.large || "",
    genres: item.genres || [],
    rating: item.averageScore ?? null,
  };
}

export default function Recommendations({ onSelect, selectedAnimeId }) {
  const [genre, setGenre] = useState("All");
  const [anime, setAnime] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadRecommendations() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        if (genre !== "All") {
          params.set("genre", genre);
        }

        const response = await fetch(
          `${API_URL}/api/recommendations?${params.toString()}`,
          { signal: controller.signal },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Could not load anime recommendations.",
          );
        }

        setAnime((data.recommendations || []).map(normalizeAnime));
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadRecommendations();

    return () => controller.abort();
  }, [genre, retry]);

  return (
    <section className="recommendations-section">
      <div className="recommendations-heading">
        <div>
          <span className="recommendations-kicker">DISCOVER SOMETHING NEW</span>
          <h2>Recommended Anime</h2>
          <p>Find your next favourite series.</p>
        </div>
      </div>

      <div className="recommendation-genres" aria-label="Filter anime by genre">
        {GENRES.map((item) => (
          <button
            key={item}
            type="button"
            className={`genre-chip ${genre === item ? "active" : ""}`}
            aria-pressed={genre === item}
            onClick={() => setGenre(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {loading && (
        <p className="recommendations-status">Finding anime for you...</p>
      )}

      {!loading && error && (
        <div className="recommendations-status recommendations-error">
          <p>{error}</p>
          <button type="button" onClick={() => setRetry((value) => value + 1)}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && anime.length === 0 && (
        <p className="recommendations-status">
          No anime found for this genre. Try another category.
        </p>
      )}

      {!loading && !error && anime.length > 0 && (
        <div className="recommendation-grid">
          {anime.map((item) => (
            <article className="recommendation-card" key={item.id}>
              <button
                type="button"
                className="recommendation-poster-button"
                onClick={() => onSelect?.(item)}
                aria-label={`View ${item.title}`}
              >
                {item.image ? (
                  <img
                    className="recommendation-poster"
                    src={item.image}
                    alt={`${item.title} poster`}
                    loading="lazy"
                  />
                ) : (
                  <div className="recommendation-poster poster-placeholder">
                    No image available
                  </div>
                )}
                <span className="recommendation-view">View anime</span>
              </button>

              <div className="recommendation-info">
                <button
                  type="button"
                  className="recommendation-title"
                  onClick={() => onSelect?.(item)}
                >
                  {item.title}
                </button>

                <div className="recommendation-meta">
                  {item.rating != null && (
                    <span>★ {(item.rating / 10).toFixed(1)}</span>
                  )}
                  {item.episodes && <span>{item.episodes} episodes</span>}
                </div>

                <div className="recommendation-tags">
                  {item.genres.slice(0, 3).map((itemGenre) => (
                    <span key={itemGenre}>{itemGenre}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="recommendations-footer">
        Anime information provided by AniList.
      </p>
    </section>
  );
}
