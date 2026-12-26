import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLE_LABEL } from '../../utils/constants.js';
import Brand from './Brand.jsx';
import Icon from '../ui/Icon.jsx';
import Avatar from '../ui/Avatar.jsx';

const NAV = {
  CITIZEN: [
    { to: '/citizen', label: 'Overview', icon: 'home', end: true },
    { to: '/citizen/complaints', label: 'My complaints', icon: 'list' },
    { to: '/citizen/new', label: 'Report an issue', icon: 'plus' },
  ],
  OFFICER: [{ to: '/officer', label: 'Assigned to me', icon: 'list', end: true }],
  DEPARTMENT_MANAGER: [{ to: '/manager', label: 'Complaints queue', icon: 'list', end: true }],
  ADMIN: [
    { to: '/admin', label: 'Overview', icon: 'home', end: true },
    { to: '/admin/complaints', label: 'All complaints', icon: 'list' },
    { to: '/admin/departments', label: 'Departments', icon: 'building' },
    { to: '/admin/officers', label: 'Officers', icon: 'users' },
    { to: '/admin/managers', label: 'Department managers', icon: 'shield' },
  ],
};

export default function AppLayout() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  // Close the mobile drawer after navigating.
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const items = [...(NAV[role] || []), { to: '/profile', label: 'My profile', icon: 'user' }];

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app">
      <div className="topbar">
        <button type="button" className="icon-btn icon-btn--light" onClick={() => setOpen(true)} aria-label="Open menu">
          <Icon name="menu" size={22} />
        </button>
        <Brand light />
        <span className="topbar__spacer" />
      </div>

      {open ? <div className="scrim" onClick={() => setOpen(false)} aria-hidden="true" /> : null}

      <aside className={`sidebar${open ? ' is-open' : ''}`} aria-label="Main navigation">
        <div className="sidebar__top">
          <Brand light />
          <button type="button" className="icon-btn icon-btn--light sidebar__close" onClick={() => setOpen(false)} aria-label="Close menu">
            <Icon name="x" />
          </button>
        </div>

        <nav className="sidebar__nav">
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}>
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__user">
          <Avatar name={user?.name} src={user?.profileImgUrl} size={38} />
          <div className="sidebar__who">
            <strong>{user?.name}</strong>
            <span>{ROLE_LABEL[role] || role}</span>
          </div>
          <button type="button" className="icon-btn icon-btn--light" onClick={handleLogout} aria-label="Sign out" title="Sign out">
            <Icon name="logout" />
          </button>
        </div>
      </aside>

      <main className="main" id="main">
        <Outlet />
      </main>
    </div>
  );
}
