import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

type Favorite = { id: string; challenge: { id: string; title: string; type: string; organizer: string; category?: { name: string } } };

export function FavoritesPage() {
  const [items, setItems] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/favorites/me').then((res) => {
      setItems(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (!localStorage.getItem('token')) return <div className="emptyState glassCard">Login to view favorites.</div>;
  if (loading) return <div className="emptyState glassCard">Loading favorites...</div>;

  return (
    <div className="pageStack">
      <section className="pageHero glassCard compactHero">
        <div>
          <span className="eyebrow">Personal dashboard</span>
          <h1>Saved opportunities</h1>
          <p>Keep the most interesting hackathons and contests in one place.</p>
        </div>
      </section>
      <div className="cardsGrid">
        {items.map((item) => (
          <article key={item.id} className="challengeCard glassCard">
            <span className="badge">{item.challenge.type}</span>
            <h3>{item.challenge.title}</h3>
            <p className="cardText">{item.challenge.organizer}</p>
            <div className="cardActions">
              <Link to={`/challenges/${item.challenge.id}`} className="primaryButton smallButton">Open details</Link>
            </div>
          </article>
        ))}
      </div>
      {items.length === 0 && <div className="emptyState glassCard">No saved items yet.</div>}
    </div>
  );
}
