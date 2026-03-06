import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client';

type Comment = { id: string; content: string; createdAt: string; user: { fullName: string; email: string } };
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
  prize?: string;
  featured: boolean;
  isFavorite?: boolean;
  category?: { name: string };
  comments: Comment[];
  _count?: { favorites: number; comments: number };
};

export function ChallengeDetailsPage() {
  const { id } = useParams();
  const [item, setItem] = useState<Challenge | null>(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await api.get(`/challenges/${id}`);
    setItem(res.data);
    setLoading(false);
  }

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, [id]);

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    await api.post(`/comments/${id}`, { content });
    setContent('');
    load();
  }

  async function toggleFavorite() {
    if (!item) return;
    if (item.isFavorite) await api.delete(`/favorites/${item.id}`);
    else await api.post(`/favorites/${item.id}`);
    load();
  }

  if (loading) return <div className="emptyState glassCard">Loading challenge...</div>;
  if (!item) return <div className="emptyState glassCard">Challenge not found.</div>;

  return (
    <div className="pageStack">
      <section className="detailsGrid">
        <article className="glassCard detailsMain">
          <div className="cardTopRow">
            <span className="badge">{item.type}</span>
            <span className="mutedPill">{item.locationType}</span>
          </div>
          <h1>{item.title}</h1>
          <p className="cardText">{item.description}</p>
          <div className="detailList">
            <span><b>Organizer:</b> {item.organizer}</span>
            <span><b>Category:</b> {item.category?.name}</span>
            <span><b>Start:</b> {new Date(item.startDate).toLocaleDateString()}</span>
            <span><b>End:</b> {new Date(item.endDate).toLocaleDateString()}</span>
            <span><b>Prize:</b> {item.prize || 'Not specified'}</span>
          </div>
          <div className="cardActions">
            <a className="primaryButton" href={item.officialUrl} target="_blank" rel="noreferrer">Open official page</a>
            <button className="secondaryButton" onClick={toggleFavorite}>{item.isFavorite ? 'Remove favorite' : 'Save to favorites'}</button>
          </div>
        </article>

        <aside className="glassCard detailsSide">
          <h3>Community</h3>
          <div className="statCard glassCard"><div className="statValue">⭐ {item._count?.favorites || 0}</div><div className="statLabel">Users saved this entry</div></div>
          <div className="statCard glassCard"><div className="statValue">💬 {item._count?.comments || 0}</div><div className="statLabel">Comments posted</div></div>
        </aside>
      </section>

      <section className="glassCard commentsPanel">
        <h2>Comments</h2>
        <form className="commentForm" onSubmit={submitComment}>
          <input placeholder="Write your comment" value={content} onChange={(e) => setContent(e.target.value)} />
          <button className="primaryButton" type="submit">Post</button>
        </form>
        <div className="commentList">
          {item.comments.length === 0 ? (
            <div className="miniNote">No comments yet.</div>
          ) : (
            item.comments.map((comment) => (
              <div key={comment.id} className="commentItem">
                <div className="commentAuthor">{comment.user.fullName}</div>
                <div className="miniNote">{new Date(comment.createdAt).toLocaleString()}</div>
                <p>{comment.content}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
