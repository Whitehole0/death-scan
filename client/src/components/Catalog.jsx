import { Link } from '../App.jsx';

export function PageHeading({ kicker, title, description, action }) {
  return <div className="page-heading"><div><span className="eyebrow">{kicker}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>;
}

export function SeriesCard({ series }) {
  return <Link to={`/series/${series.slug}`} className="series-card"><div className="cover-wrap">{series.coverUrl ? <img src={series.coverUrl} alt={`${series.title} cover`} loading="lazy"/> : <div className="cover-fallback"><img src="/assets/brand/death-scan-mark.svg" alt=""/><span>DEATH SCAN</span></div>}<span className="status-pill">{series.status}</span></div><div className="series-card-body"><h3>{series.title}</h3><p>{series.latestChapter ? `Chapter ${series.latestChapter.number}` : 'New story'}</p><div className="tag-row">{(series.genres || []).slice(0, 2).map((genre) => <span key={genre.id}>{genre.name}</span>)}</div></div></Link>;
}

export function Notice({ children, kind = 'error' }) { return children ? <div className={`notice notice-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{children}</div> : null; }

export function Loading({ label = 'Loading the archive' }) { return <div className="loading"><span className="loader"/><span>{label}</span></div>; }
