import { useEffect, useState } from 'react';
import { catalogApi } from '../lib/api.js';
import { Loading, Notice, PageHeading, SeriesCard } from '../components/Catalog.jsx';

export function BrowsePage() {
  const [genres, setGenres] = useState([]); const [series, setSeries] = useState([]); const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState({ q: '', genre: '', status: '', sort: 'updated' }); const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  useEffect(() => { catalogApi.genres().then((result) => setGenres(result.data || [])).catch(() => {}); }, []);
  useEffect(() => { let active = true; setLoading(true); setError(''); catalogApi.series({ ...filters, page, limit: 12 }).then((result) => { if (active) { setSeries(result.data || []); setPagination(result.pagination); } }).catch((err) => { if (active) setError(err.message); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [filters, page]);
  function update(key, value) { setPage(1); setFilters((old) => ({ ...old, [key]: value })); }
  return <main>
    <section className="hero"><img src="/assets/images/death-scan-cover.jpg" alt=""/><div className="hero-shade"/><div className="hero-copy"><span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span><h1>Stories from<br/><em>the shadows.</em></h1><p>Discover worlds where every story leaves a mark.</p><a href="#catalog" className="button">Explore the archive <span>↓</span></a><div className="hero-caption"><i/> DEATH SCAN / MANHWA ARCHIVE</div></div><div className="hero-stamp">DS<br/><span>EST. MMXXIV</span></div></section>
    <section id="catalog" className="page-wrap catalog-section"><PageHeading kicker="THE ARCHIVE" title="Find your next world" description="A growing library of stories, updated chapter by chapter."/>
      <div className="filters"><label className="search-field"><span>⌕</span><input value={filters.q} onChange={(e) => update('q', e.target.value)} placeholder="Search titles or alternate names" aria-label="Search series"/></label><select aria-label="Filter genre" value={filters.genre} onChange={(e) => update('genre', e.target.value)}><option value="">All genres</option>{genres.map((genre) => <option key={genre.id} value={genre.slug}>{genre.name}</option>)}</select><select aria-label="Filter status" value={filters.status} onChange={(e) => update('status', e.target.value)}><option value="">Any status</option>{['ONGOING','COMPLETED','HIATUS','CANCELLED'].map((value) => <option key={value} value={value}>{value}</option>)}</select><select aria-label="Sort series" value={filters.sort} onChange={(e) => update('sort', e.target.value)}><option value="updated">Recently updated</option><option value="newest">Recently added</option><option value="title">Title A–Z</option></select></div>
      <Notice>{error}</Notice>{loading ? <Loading/> : series.length ? <div className="series-grid">{series.map((item) => <SeriesCard key={item.id} series={item}/>)}</div> : <div className="empty-state"><span className="eyebrow">NO MATCHES FOUND</span><h2>The archive is quiet.</h2><p>Try another title or filter.</p></div>}
      {pagination?.totalPages > 1 && <div className="pagination"><button disabled={page <= 1} onClick={() => setPage(page - 1)}>← Previous</button><span>Page {page} / {pagination.totalPages}</span><button disabled={page >= pagination.totalPages} onClick={() => setPage(page + 1)}>Next →</button></div>}
    </section>
  </main>;
}
