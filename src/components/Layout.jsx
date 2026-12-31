import { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  Home,
  Search,
  LayoutGrid,
  CalendarClock,
  Menu,
  X,
  ArrowUpRight,
  BookmarkCheck,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import ToastContainer from './Toast';
import ScheduleModal from './ScheduleModal';
import CompleteTaskModal from './CompleteTaskModal';
import TaskDetailModal from './TaskDetailModal';
import { usePortal } from '../context/PortalContext';
import { useSchedule } from '../context/ScheduleContext';
import { TOTAL_SUBCATEGORIES } from '../data/catalog';
import './Layout.css';

const PRIMARY_NAV = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/search', label: 'Global Search', icon: Search },
  { to: '/my-portal', label: 'My Portal', icon: LayoutGrid, badgeKey: 'portal' },
  { to: '/schedule', label: 'My Schedule', icon: CalendarClock, badgeKey: 'schedule' },
];

export default function Layout({ children }) {
  const { myPortalIds } = usePortal();
  const { stats } = useSchedule();
  const location = useLocation();
  const [menuOpenPath, setMenuOpenPath] = useState(null);
  const mobileMenuOpen = menuOpenPath === location.pathname;

  const setMobileMenuOpen = (open) => {
    setMenuOpenPath(open ? location.pathname : null);
  };

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMenuOpenPath(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileMenuOpen]);

  const counts = {
    portal: myPortalIds.length,
    schedule: stats.pending,
  };

  const renderNavContent = (onItemClick) => (
    <div className="sidebar__group">
      <p className="sidebar__section-label">Navigation</p>
      <ul className="sidebar__list">
        {PRIMARY_NAV.map(({ to, label, icon: Icon, end, badgeKey }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              onClick={onItemClick}
              className={({ isActive }) =>
                `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
              }
            >
              <Icon size={19} className="sidebar__link-icon" aria-hidden="true" />
              <span className="sidebar__link-text">{label}</span>
              {badgeKey && (
                <span
                  className={`sidebar__badge ${
                    badgeKey === 'portal' && counts.portal > 0
                      ? 'sidebar__badge--blue'
                      : badgeKey === 'schedule' && stats.overdue > 0
                        ? 'sidebar__badge--rose'
                        : badgeKey === 'schedule' && counts.schedule > 0
                          ? 'sidebar__badge--blue'
                          : ''
                  }`}
                >
                  {counts[badgeKey]}
                </span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="app-shell">
      {/* Desktop Sidebar */}
      <aside className="sidebar" aria-label="Main navigation">
        <div className="sidebar__brand">
          <Link to="/" aria-label="TechPath Home">
            <BrandLogo variant="dark" />
          </Link>
        </div>

        <nav className="sidebar__nav">{renderNavContent()}</nav>

        <div className="sidebar__footer">
          <div className="sidebar__tip-card">
            <div className="sidebar__tip-icon" aria-hidden="true">
              <BookmarkCheck size={16} />
            </div>
            <p className="sidebar__tip-title">Saved Locally</p>
            <p className="sidebar__tip-text">
              Your Portal and Schedule tasks persist in your browser—no login needed.
            </p>
            <Link to="/schedule" className="sidebar__tip-link">
              Open My Schedule
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="mobile-header">
        <Link to="/" aria-label="TechPath Home">
          <BrandLogo variant="light" compact />
        </Link>
        <div className="mobile-header__actions">
          <Link to="/search" className="mobile-header__icon-btn" aria-label="Global Search">
            <Search size={18} aria-hidden="true" />
          </Link>
          <Link
            to="/schedule"
            className="mobile-header__chip"
            aria-label={`My Schedule (${counts.schedule} pending)`}
          >
            <CalendarClock size={16} aria-hidden="true" />
            <span>{counts.schedule}</span>
          </Link>
          <button
            type="button"
            className="mobile-header__menu-btn"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-drawer"
          >
            <Menu size={22} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile Slide-over Drawer */}
      {mobileMenuOpen && (
        <div
          className="drawer-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}
      <div
        id="mobile-drawer"
        className={`mobile-drawer ${mobileMenuOpen ? 'mobile-drawer--open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        aria-hidden={!mobileMenuOpen}
      >
        <div className="mobile-drawer__header">
          <BrandLogo variant="dark" />
          <button
            type="button"
            className="mobile-drawer__close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        <nav className="mobile-drawer__nav">
          {renderNavContent(() => setMobileMenuOpen(false))}
        </nav>

        <div className="mobile-drawer__footer">
          <p>TechPath – Job &amp; Career Hub</p>
          <span>10 Categories · {TOTAL_SUBCATEGORIES} Subcategories · LocalStorage</span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="app-main-wrapper">
        <main className="app-main" id="main-content">
          {children}
        </main>

        <footer className="app-footer">
          <div className="app-footer__inner">
            <div className="app-footer__brand">
              <strong>TechPath</strong> — Job &amp; Career Hub
            </div>
            <div className="app-footer__links">
              <Link to="/">Home</Link>
              <Link to="/search">Search</Link>
              <Link to="/platforms">Job Platforms</Link>
              <Link to="/my-portal">My Portal</Link>
              <Link to="/schedule">My Schedule</Link>
            </div>
            <p className="app-footer__copy">
              10 curated career categories, {TOTAL_SUBCATEGORIES} subcategories. All selections &amp; schedules stay private in your browser.
            </p>
          </div>
        </footer>
      </div>

      {/* Global Schedule Modals & Toasts */}
      <ScheduleModal />
      <CompleteTaskModal />
      <TaskDetailModal />
      <ToastContainer />
    </div>
  );
}
