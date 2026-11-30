import { Bookmark, Play, Star } from 'lucide-react'

export default function AnimeCard({ anime, saved, onSave, onOpen, compact = false }) {
  const title = anime.title?.english || anime.title?.romaji || 'Untitled anime'
  return (
    <article className={`anime-card ${compact ? 'compact' : ''}`}>
      <button className="poster-button" onClick={() => onOpen(anime)} aria-label={`View ${title}`}>
        <img src={anime.coverImage?.extraLarge || anime.coverImage?.large} alt={`${title} poster`} loading="lazy" />
        <span className="poster-shade" />
        <span className="poster-play"><Play size={19} fill="currentColor" /></span>
        {anime.averageScore && <span className="score"><Star size={12} fill="currentColor" /> {(anime.averageScore / 10).toFixed(1)}</span>}
      </button>
      <button className={`save-button ${saved ? 'is-saved' : ''}`} onClick={() => onSave(anime)} aria-label={saved ? 'Remove from watchlist' : 'Add to watchlist'}>
        <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
      </button>
      <div className="card-copy">
        <button className="card-title" onClick={() => onOpen(anime)}>{title}</button>
        <div className="card-meta"><span>{anime.seasonYear || '—'}</span><i /> <span>{anime.format || 'ANIME'}</span></div>
      </div>
    </article>
  )
}
