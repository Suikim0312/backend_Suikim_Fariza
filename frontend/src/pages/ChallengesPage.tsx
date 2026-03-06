import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getStoredUser } from '../api/client';

type Category = { id: string; name: string };
type Challenge = {
  id: string;
  title: string;
  description: string;
  organizer: string;
  type: string;
  locationType: string;
  officialUrl: string;
  startDate: string;
  endDate: string;
  featured: boolean;
  isFavorite?: boolean;
  _count?: { favorites: number; comments: number };
  category?: { id: string; name: string };
};

export function ChallengesPage() {
  const user = getStoredUser();
  const [items, setItems] = useState<Challenge[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState({ search: '', type: '', locationType: '', categoryId: '', featured: '', sortBy: 'createdAt', order: 'desc', page: 1 });
  const [meta, setMeta] = useState({ totalPages: 1 });

  async function load() {
    setLoading(true);
    const res = await api.get('/challenges', { params: { ...query, limit: 9 } });
    setItems(res.data.data || []);
    setMeta(res.data.meta || { totalPages: 1 });
    setLoading(false);
  }

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, [query.search, query.type, query.locationType, query.categoryId, query.featured, query.sortBy, query.order, query.page]);

  async function toggleFavorite(challenge: Challenge) {
    if (!localStorage.getItem('token')) return alert('Please login first');
    if (challenge.isFavorite) {
      await api.delete(`/favorites/${challenge.id}`);
    } else {
      await api.post(`/favorites/${challenge.id}`);
    }
    load();
  }

  const title = useMemo(() => user?.role === 'ADMIN' ? 'Manage and explore all entries' : 'Discover your next opportunity', [user?.role]);

  return (
    <div className="pageStack">
      <section className="pageHero glassCard compactHero">
        <div>
          <span className="eyebrow">Directory</span>
          <h1>{title}</h1>
          <p>Browse hackathons, internships, olympiads and contests. Filter by type, mode, category and save favorites.</p>
        </div>
        {user?.role === 'ADMIN' && <Link className="primaryButton" to="/admin">Open admin dashboard</Link>}
      </section>

      <section className="toolbar glassCard toolbarGrid">
        <input value={query.search} onChange={(e) => setQuery({ ...query, search: e.target.value, page: 1 })} placeholder="Search by title, description or organizer" />
        <select value={query.type} onChange={(e) => setQuery({ ...query, type: e.target.value, page: 1 })}>
          <option value="">All types</option>
          <option value="HACKATHON">Hackathon</option>
          <option value="OPPORTUNITY">Opportunity</option>
          <option value="CONTEST">Contest</option>
          <option value="OLYMPIAD">Olympiad</option>
          <option value="INTERNSHIP">Internship</option>
        </select>
        <select value={query.locationType} onChange={(e) => setQuery({ ...query, locationType: e.target.value, page: 1 })}>
          <option value="">All modes</option>
          <option value="ONLINE">Online</option>
          <option value="HYBRID">Hybrid</option>
          <option value="OFFLINE">Offline</option>
        </select>
        <select value={query.categoryId} onChange={(e) => setQuery({ ...query, categoryId: e.target.value, page: 1 })}>
          <option value="">All categories</option>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
        <select value={query.featured} onChange={(e) => setQuery({ ...query, featured: e.target.value, page: 1 })}>
          <option value="">All entries</option>
          <option value="true">Featured only</option>
        </select>
        <select value={query.sortBy} onChange={(e) => setQuery({ ...query, sortBy: e.target.value })}>
          <option value="createdAt">Newest</option>
          <option value="startDate">Start date</option>
          <option value="endDate">Deadline</option>
          <option value="title">Title</option>
        </select>
      </section>

      {loading ? (
        <div className="emptyState glassCard">Loading...</div>
      ) : items.length === 0 ? (
        <div className="emptyState glassCard">Nothing found. Try another filter or create a new opportunity from the admin page.</div>
      ) : (
        <>
          <div className="cardsGrid">
            {items.map((item) => (
              <article className="challengeCard glassCard" key={item.id}>
                <div className="cardTopRow">
                  <span className="badge">{item.type}</span>
                  <span className="mutedPill">{item.locationType}</span>
                </div>
                <h3>{item.title}</h3>
                <p className="cardText">{item.description}</p>
                <div className="cardMeta">
                  <span>{item.organizer}</span>
                  <span>{item.category?.name || 'General'}</span>
                  <span>{new Date(item.endDate).toLocaleDateString()}</span>
                </div>
                <div className="cardStats">
                  <span>⭐ {item._count?.favorites || 0}</span>
                  <span>💬 {item._count?.comments || 0}</span>
                </div>
                <div className="cardActions">
                  <Link to={`/challenges/${item.id}`} className="secondaryButton smallButton">View details</Link>
                  <a href={item.officialUrl} target="_blank" rel="noreferrer" className="primaryButton smallButton">Open link</a>
                  <button className="secondaryButton smallButton" onClick={() => toggleFavorite(item)}>
                    {item.isFavorite ? 'Remove favorite' : 'Save'}
                  </button>
                </div>
              </article>
            ))}
          </div>
          <div className="paginationRow">
            <button className="secondaryButton smallButton" disabled={query.page <= 1} onClick={() => setQuery({ ...query, page: query.page - 1 })}>Previous</button>
            <span className="miniNote">Page {query.page} of {meta.totalPages}</span>
            <button className="secondaryButton smallButton" disabled={query.page >= meta.totalPages} onClick={() => setQuery({ ...query, page: query.page + 1 })}>Next</button>
          </div>
        </>
      )}
    </div>
  );
}
