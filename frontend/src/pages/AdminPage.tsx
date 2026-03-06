import { useEffect, useMemo, useState } from 'react';
import { api, getStoredUser } from '../api/client';

type Category = { id: string; name: string };
type Challenge = { id: string; title: string; type: string; organizer: string; category?: { name: string } };

const initialForm = {
  title: '',
  description: '',
  organizer: '',
  type: 'HACKATHON',
  locationType: 'ONLINE',
  startDate: '',
  endDate: '',
  registrationDeadline: '',
  prize: '',
  officialUrl: '',
  imageUrl: '',
  status: 'UPCOMING',
  featured: false,
  categoryId: '',
};

export function AdminPage() {
  const user = getStoredUser();
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<Challenge[]>([]);
  const [categoryName, setCategoryName] = useState('');
  const [form, setForm] = useState(initialForm);

  const denied = useMemo(() => user?.role !== 'ADMIN', [user?.role]);

  async function load() {
    const [catRes, chRes] = await Promise.all([api.get('/categories'), api.get('/challenges', { params: { limit: 50 } })]);
    setCategories(catRes.data);
    setItems(chRes.data.data || []);
    setForm((prev) => ({ ...prev, categoryId: prev.categoryId || catRes.data[0]?.id || '' }));
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  if (denied) return <div className="emptyState glassCard">Admin access only.</div>;

  async function createCategory(e: React.FormEvent) {
    e.preventDefault();
    await api.post('/categories', { name: categoryName, slug: categoryName.toLowerCase().replaceAll(' ', '-') });
    setCategoryName('');
    load();
  }

  async function createChallenge(e: React.FormEvent) {
    e.preventDefault();
    await api.post('/challenges', form);
    setForm({ ...initialForm, categoryId: form.categoryId || categories[0]?.id || '' });
    load();
  }

  async function removeChallenge(id: string) {
    await api.delete(`/challenges/${id}`);
    load();
  }

  return (
    <div className="pageStack">
      <section className="pageHero glassCard compactHero">
        <div>
          <span className="eyebrow">Admin panel</span>
          <h1>Create and manage opportunities</h1>
          <p>Add new hackathons, internships and contests, then delete outdated entries.</p>
        </div>
      </section>

      <div className="adminGrid">
        <section className="glassCard adminPanel">
          <h2>Create category</h2>
          <form className="authForm" onSubmit={createCategory}>
            <input value={categoryName} onChange={(e) => setCategoryName(e.target.value)} placeholder="Example: Internship" />
            <button className="primaryButton" type="submit">Add category</button>
          </form>
        </section>

        <section className="glassCard adminPanel wide">
          <h2>Add new opportunity</h2>
          <form className="adminFormGrid" onSubmit={createChallenge}>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" />
            <input value={form.organizer} onChange={(e) => setForm({ ...form, organizer: e.target.value })} placeholder="Organizer" />
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" />
            <input value={form.officialUrl} onChange={(e) => setForm({ ...form, officialUrl: e.target.value })} placeholder="Official URL" />
            <input value={form.prize} onChange={(e) => setForm({ ...form, prize: e.target.value })} placeholder="Prize / reward" />
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="HACKATHON">Hackathon</option><option value="OPPORTUNITY">Opportunity</option><option value="CONTEST">Contest</option><option value="OLYMPIAD">Olympiad</option><option value="INTERNSHIP">Internship</option>
            </select>
            <select value={form.locationType} onChange={(e) => setForm({ ...form, locationType: e.target.value })}>
              <option value="ONLINE">Online</option><option value="HYBRID">Hybrid</option><option value="OFFLINE">Offline</option>
            </select>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="UPCOMING">Upcoming</option><option value="OPEN">Open</option><option value="CLOSED">Closed</option><option value="ARCHIVED">Archived</option>
            </select>
            <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
            <input type="datetime-local" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            <input type="datetime-local" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            <label className="checkboxRow"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured</label>
            <button className="primaryButton" type="submit">Create item</button>
          </form>
        </section>
      </div>

      <section className="glassCard adminPanel">
        <h2>Existing entries</h2>
        <div className="adminList">
          {items.map((item) => (
            <div key={item.id} className="adminListRow">
              <div>
                <strong>{item.title}</strong>
                <div className="miniNote">{item.type} · {item.organizer} · {item.category?.name}</div>
              </div>
              <button className="secondaryButton smallButton" onClick={() => removeChallenge(item.id)}>Delete</button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
