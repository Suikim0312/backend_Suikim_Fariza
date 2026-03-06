import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { PropsWithChildren } from 'react';
import { getStoredUser } from '../api/client';

export function Layout({ children }: PropsWithChildren) {
  const user = getStoredUser();
  const isLoggedIn = !!localStorage.getItem('token');
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/challenges', label: 'Explore' },
    { to: '/favorites', label: 'Favorites', protected: true },
    { to: '/admin', label: 'Admin', protected: true, admin: true },
  ];

  return (
    <div className="appShell">
      <div className="bgGlow bgGlowOne" />
      <div className="bgGlow bgGlowTwo" />

      <header className="siteHeader">
        <div className="container headerInner">
          <Link to="/" className="brandBlock">
            <div className="brandLogo">CG</div>
            <div>
              <div className="brandTitle">Challenge Gateway</div>
              <div className="brandSubtitle">Hackathons • Opportunities • Contests</div>
            </div>
          </Link>

          <nav className="navPills">
            {navItems
              .filter((item) => {
                if (item.protected && !isLoggedIn) return false;
                if (item.admin && user?.role !== 'ADMIN') return false;
                return true;
              })
              .map((item) => (
                <Link key={item.to} to={item.to} className={location.pathname === item.to ? 'navPill active' : 'navPill'}>
                  {item.label}
                </Link>
              ))}

            {!isLoggedIn && (
              <>
                <Link to="/login" className={location.pathname === '/login' ? 'navPill active' : 'navPill'}>
                  Login
                </Link>
                <Link to="/register" className="navPill navAccent">
                  Register
                </Link>
              </>
            )}

            {isLoggedIn && user && <span className="userChip">{user.fullName} · {user.role}</span>}

            {isLoggedIn && (
              <button
                className="navPill navAccent buttonReset"
                onClick={() => {
                  localStorage.removeItem('token');
                  localStorage.removeItem('user');
                  navigate('/');
                }}
              >
                Logout
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="container mainContent">{children}</main>
    </div>
  );
}
