import { Link } from 'react-router-dom';

export function HomePage() {
  return (
    <div className="pageStack">
      <section className="heroPanel">
        <div className="heroContent glassCard">
          <span className="eyebrow">Student tech platform</span>
          <h1>Find hackathons, opportunities and competitions in one place.</h1>
          <p>
            Challenge Gateway helps students discover events, save favorites, comment on opportunities and manage content
            through a clean admin dashboard.
          </p>
          <div className="heroActions">
            <Link to="/challenges" className="primaryButton">Explore opportunities</Link>
            <Link to="/register" className="secondaryButton">Create account</Link>
          </div>
          <div className="statsGrid">
            <div className="statCard glassCard"><div className="statValue">5 types</div><div className="statLabel">Hackathon, olympiad, contest, internship, opportunity</div></div>
            <div className="statCard glassCard"><div className="statValue">Search + filters</div><div className="statLabel">Quickly find the right event by type, mode and category</div></div>
            <div className="statCard glassCard"><div className="statValue">Favorites + comments</div><div className="statLabel">Keep track of interesting events and discuss them</div></div>
          </div>
        </div>
        <aside className="heroSide glassCard">
          <h3 className="heroMiniTitle">What the platform supports</h3>
          <ul className="featureList">
            <li>JWT registration and login</li>
            <li>Admin content creation and deletion</li>
            <li>Opportunity, hackathon and contest browsing</li>
            <li>Search, sorting, pagination and filters</li>
            <li>Favorites and comments</li>
          </ul>
        </aside>
      </section>
    </div>
  );
}
