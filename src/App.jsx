import { useEffect, useMemo, useState } from 'react'
import { Aperture, ArrowRight, Bookmark, Check, ChevronDown, Compass, Flame, Grid2X2, Menu, Moon, Search, Settings2, Sparkles, Sun, X } from 'lucide-react'
import AnimeCard from './components/AnimeCard'
import AnimeModal from './components/AnimeModal'
import { getPopular, getTrending, searchAnime } from './api/anilist'

const GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Mystery', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller']
const readStore = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
const titleOf = a => a?.title?.english || a?.title?.romaji || 'Untitled anime'

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('animesage-theme') || 'dark')
  const [activeTab, setActiveTab] = useState('home')
  const [trending, setTrending] = useState([])
  const [popular, setPopular] = useState([])
  const [watchlist, setWatchlist] = useState(() => readStore('animesage-watchlist', []))
  const [progress, setProgress] = useState(() => readStore('animesage-progress', []))
  const [selected, setSelected] = useState(null)
  const [searchText, setSearchText] = useState('')
  const [genre, setGenre] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('animesage-theme', theme)
  }, [theme])
  useEffect(() => {
    let live = true
    Promise.all([getTrending(), getPopular()])
      .then(([t, p]) => { if (live) { setTrending(t); setPopular(p); setError('') } })
      .catch(() => { if (live) setError('We could not reach AniList. Check your connection and try again.') })
      .finally(() => { if (live) setLoading(false) })
    return () => { live = false }
  }, [])
  useEffect(() => { localStorage.setItem('animesage-watchlist', JSON.stringify(watchlist)) }, [watchlist])
  useEffect(() => { localStorage.setItem('animesage-progress', JSON.stringify(progress)) }, [progress])

  const savedIds = useMemo(() => new Set(watchlist.map(a => a.id)), [watchlist])
  const toggleSave = anime => {
    const exists = savedIds.has(anime.id)
    setWatchlist(old => exists ? old.filter(a => a.id !== anime.id) : [anime, ...old])
    setToast(exists ? 'Removed from your watchlist' : 'Added to your watchlist')
    window.setTimeout(() => setToast(''), 2200)
  }
  const trackAnime = anime => {
    setProgress(old => [{ ...anime, currentEpisode: Math.max(1, old.find(a => a.id === anime.id)?.currentEpisode || 1), updatedAt: Date.now() }, ...old.filter(a => a.id !== anime.id)])
    setSelected(null)
    setActiveTab('continue')
  }
  const updateEpisode = (anime, delta) => setProgress(old => old.map(a => a.id === anime.id ? { ...a, currentEpisode: Math.max(1, Math.min(a.episodes || 9999, a.currentEpisode + delta)), updatedAt: Date.now() } : a))
  const runSearch = async (e) => {
    e?.preventDefault()
    setSearching(true); setError('')
    try { setResults(await searchAnime(searchText.trim(), genre || null)); setActiveTab('discover') }
    catch { setError('Search is unavailable right now. Please try again.') }
    finally { setSearching(false) }
  }
  const openDiscover = () => { setActiveTab('discover'); setMobileMenu(false); if (!results.length && !searchText) setResults(trending) }
  const navItems = [
    { id: 'home', label: 'Home', icon: Grid2X2 },
    { id: 'discover', label: 'Discover', icon: Compass },
    { id: 'watchlist', label: 'My watchlist', icon: Bookmark },
    { id: 'continue', label: 'Continue watching', icon: PlayIcon }
  ]
  const sectionTitle = activeTab === 'watchlist' ? 'Your watchlist' : activeTab === 'continue' ? 'Continue watching' : activeTab === 'discover' ? 'Explore anime' : 'Trending this season'
  const displayed = activeTab === 'watchlist' ? watchlist : activeTab === 'continue' ? progress : activeTab === 'discover' ? results : trending
  const featured = trending[0]

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={() => setActiveTab('home')}><span className="brand-mark"><Aperture size={21} /></span><span>anime<span className="brand-accent">sage</span></span></a>
        <nav className={`main-nav ${mobileMenu ? 'open' : ''}`}>
          {navItems.map(item => <button key={item.id} className={activeTab === item.id ? 'nav-link active' : 'nav-link'} onClick={() => { setActiveTab(item.id); setMobileMenu(false) }}><item.icon size={17} />{item.label}{item.id === 'watchlist' && watchlist.length > 0 && <span className="nav-count">{watchlist.length}</span>}</button>)}
        </nav>
        <div className="top-actions">
          <form className="top-search" onSubmit={runSearch}><Search size={17} /><input value={searchText} onChange={e => setSearchText(e.target.value)} placeholder="Search anime..." aria-label="Search anime" /><kbd>↵</kbd></form>
          <button className="icon-button theme-toggle" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
          <button className="icon-button mobile-toggle" onClick={() => setMobileMenu(v => !v)} aria-label="Toggle menu">{mobileMenu ? <X /> : <Menu />}</button>
          <div className="avatar">S</div>
        </div>
      </header>

      <main>
        {activeTab === 'home' && (
          <>
            <section className="hero">
              <div className="hero-art" style={{ backgroundImage: featured?.bannerImage ? `url(${featured.bannerImage})` : featured?.coverImage?.extraLarge ? `url(${featured.coverImage.extraLarge})` : 'none' }} />
              <div className="hero-grain" />
              <div className="hero-content">
                <div className="hero-kicker"><span className="live-dot" /> YOUR NEXT OBSESSION STARTS HERE</div>
                <h1>Find your next<br /><em>world.</em></h1>
                <p>A universe of stories, waiting to be explored. Discover something extraordinary, one episode at a time.</p>
                <div className="hero-buttons"><button className="primary-button" onClick={openDiscover}>Explore anime <ArrowRight size={17} /></button><button className="ghost-button" onClick={() => setActiveTab('watchlist')}><Bookmark size={16} /> My watchlist</button></div>
                <div className="hero-foot"><span><Sparkles size={14} /> Curated for curious minds</span><span>POWERED BY ANILIST</span></div>
              </div>
              <div className="hero-side-label">ANIME · COMMUNITY · DISCOVERY</div>
            </section>
            {progress.length > 0 && <section className="content-section"><SectionHeading icon={PlayIcon} title="Pick up where you left off" action="View all" onAction={() => setActiveTab('continue')} /><div className="horizontal-row">{progress.slice(0, 6).map(a => <ProgressCard key={a.id} anime={a} onOpen={setSelected} onStep={updateEpisode} />)}</div></section>}
            <section className="content-section"><SectionHeading icon={Flame} title="Trending right now" subtitle="The stories everyone's talking about" action="Explore all" onAction={openDiscover} /><AnimeGrid items={trending.slice(0, 6)} loading={loading} savedIds={savedIds} onSave={toggleSave} onOpen={setSelected} /></section>
            <section className="content-section popular-section"><SectionHeading icon={Sparkles} title="Popular picks" subtitle="A good place to start" action="Discover more" onAction={openDiscover} /><AnimeGrid items={popular.slice(0, 6)} loading={loading} savedIds={savedIds} onSave={toggleSave} onOpen={setSelected} /></section>
          </>
        )}

        {activeTab !== 'home' && (
          <section className="page-section">
            <div className="page-heading"><div><span className="eyebrow">YOUR PERSONAL ANIME SPACE</span><h1>{sectionTitle}<span className="heading-period">.</span></h1><p>{activeTab === 'watchlist' ? 'All the stories you want to come back to.' : activeTab === 'continue' ? 'Keep your anime journey moving.' : 'Search, filter and find your next favourite.'}</p></div><div className="page-heading-icon"><Aperture size={32} /></div></div>
            {activeTab === 'discover' && <div className="discover-tools"><form className="discover-search" onSubmit={runSearch}><Search size={19} /><input value={searchText} onChange={e => setSearchText(e.target.value)} placeholder="Try a title, character or genre..." /><button className="primary-button" type="submit">{searching ? 'Searching…' : 'Search'}</button></form><div className="genre-filter"><Settings2 size={16} /><select value={genre} onChange={e => { setGenre(e.target.value); }} aria-label="Filter by genre"><option value="">All genres</option>{GENRES.map(g => <option key={g}>{g}</option>)}</select><ChevronDown size={14} /></div><div className="genre-chips">{GENRES.slice(0, 8).map(g => <button key={g} className={genre === g ? 'genre-chip selected' : 'genre-chip'} onClick={() => { const next = genre === g ? '' : g; setGenre(next); searchAnime(searchText.trim(), next || null).then(setResults).catch(() => setError('Could not load this genre.')) }}>{g}</button>)}</div></div>}
            {error && <div className="error-state">{error} <button onClick={() => activeTab === 'discover' ? runSearch() : location.reload()}>Retry</button></div>}
            {activeTab === 'watchlist' && watchlist.length === 0 && <EmptyState title="Your list is waiting" body="Save anime that catch your eye and they’ll show up here." action="Discover anime" onAction={openDiscover} />}
            {activeTab === 'continue' && progress.length === 0 && <EmptyState title="Nothing playing yet" body="Open an anime and choose Track progress to keep your place." action="Find something to watch" onAction={openDiscover} />}
            {activeTab === 'discover' && !results.length && !searching && <EmptyState title="Start exploring" body="Search for a title or choose a genre to find something new." action="Show trending" onAction={() => setResults(trending)} />}
            {searching && <div className="loading-line">Searching the anime universe…</div>}
            {activeTab !== 'continue' ? <AnimeGrid items={displayed} loading={activeTab === 'discover' ? false : loading} savedIds={savedIds} onSave={toggleSave} onOpen={setSelected} /> : <div className="progress-grid">{progress.map(a => <ProgressCard key={a.id} anime={a} onOpen={setSelected} onStep={updateEpisode} large />)}</div>}
          </section>
        )}
      </main>

      <footer className="footer"><a className="brand footer-brand" href="#"><span className="brand-mark"><Aperture size={18} /></span><span>anime<span className="brand-accent">sage</span></span></a><span>Made for the love of stories.</span><span>Anime data by AniList</span></footer>
      {selected && <AnimeModal anime={selected} saved={savedIds.has(selected.id)} onSave={toggleSave} onClose={() => setSelected(null)} onWatch={trackAnime} />}
      {toast && <div className="toast"><Check size={16} />{toast}</div>}
    </div>
  )
}

function PlayIcon(props) { return <span className="play-icon-wrap"><span className="play-icon-triangle" /></span> }
function SectionHeading({ icon: Icon, title, subtitle, action, onAction }) {
  return <div className="section-heading"><div className="section-heading-left"><span className="section-icon"><Icon size={17} /></span><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div></div>{action && <button className="text-action" onClick={onAction}>{action}<ArrowRight size={15} /></button>}</div>
}
function AnimeGrid({ items, loading, savedIds, onSave, onOpen }) {
  if (loading) return <div className="anime-grid">{Array.from({length: 6}, (_, i) => <div className="skeleton-card" key={i}><div /><span /><i /></div>)}</div>
  if (!items?.length) return null
  return <div className="anime-grid">{items.map(a => <AnimeCard key={a.id} anime={a} saved={savedIds.has(a.id)} onSave={onSave} onOpen={onOpen} />)}</div>
}
function ProgressCard({ anime, onOpen, onStep, large = false }) {
  const total = anime.episodes || 12
  const percent = Math.min(100, Math.round((anime.currentEpisode / total) * 100))
  return <article className={`progress-card ${large ? 'large' : ''}`}><button className="progress-poster" onClick={() => onOpen(anime)}><img src={anime.coverImage?.large || anime.coverImage?.extraLarge} alt="" /></button><div className="progress-info"><button className="progress-title" onClick={() => onOpen(anime)}>{titleOf(anime)}</button><span>Episode {anime.currentEpisode} of {anime.episodes || '—'}</span><div className="progress-track"><i style={{width: `${percent}%`}} /></div><div className="progress-controls"><button onClick={() => onStep(anime, -1)} aria-label="Previous episode">−</button><button onClick={() => onStep(anime, 1)} aria-label="Next episode">+</button></div></div></article>
}
function EmptyState({ title, body, action, onAction }) {
  return <div className="empty-state"><span><Aperture size={27} /></span><h2>{title}</h2><p>{body}</p><button className="primary-button" onClick={onAction}>{action}<ArrowRight size={16} /></button></div>
}
