import { Bookmark, ExternalLink, Play, Star, X } from 'lucide-react'

export default function AnimeModal({ anime, saved, onSave, onClose, onWatch }) {
  if (!anime) return null
  const title = anime.title?.english || anime.title?.romaji || 'Anime details'
  const description = (anime.description || 'No synopsis is available yet.').replace(/<[^>]*>/g, '')
  return (
    <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <section className="detail-modal" role="dialog" aria-modal="true" aria-label={`${title} details`}>
        <button className="icon-button modal-close" onClick={onClose} aria-label="Close"><X /></button>
        <div className="detail-banner" style={{ backgroundImage: `linear-gradient(90deg,var(--panel) 0%,transparent 100%),url(${anime.bannerImage || anime.coverImage?.extraLarge})` }} />
        <div className="detail-content">
          <div className="detail-poster"><img src={anime.coverImage?.extraLarge || anime.coverImage?.large} alt="" /></div>
          <div className="detail-info">
            <span className="eyebrow">ANIMESAGE DISCOVERY</span>
            <h2>{title}</h2>
            <div className="detail-meta">
              {anime.averageScore && <span><Star size={14} fill="currentColor" /> {(anime.averageScore / 10).toFixed(1)}</span>}
              <span>{anime.seasonYear || 'Year unknown'}</span><span>{anime.episodes ? `${anime.episodes} episodes` : 'Episodes TBA'}</span>
              <span>{anime.format || 'Series'}</span>
            </div>
            <p>{description}</p>
            <div className="genre-list">{(anime.genres || []).slice(0, 5).map(g => <span key={g}>{g}</span>)}</div>
            <div className="detail-actions">
              <button className="primary-button" onClick={() => onWatch(anime)}><Play size={16} fill="currentColor" /> Track progress</button>
              <button className={`secondary-button ${saved ? 'active' : ''}`} onClick={() => onSave(anime)}><Bookmark size={16} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'In watchlist' : 'Add to watchlist'}</button>
              {anime.siteUrl && <a className="secondary-button" href={anime.siteUrl} target="_blank" rel="noreferrer">AniList <ExternalLink size={14} /></a>}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
