import { useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import PlatformsPage from './pages/PlatformsPage';
import CategoryPage from './pages/CategoryPage';
import SubcategoryPage from './pages/SubcategoryPage';
import SearchPage from './pages/SearchPage';
import MyPortalPage from './pages/MyPortalPage';
import SchedulePage from './pages/SchedulePage';
import EmptyState from './components/EmptyState';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <Layout>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/platforms" element={<PlatformsPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/category/:categorySlug" element={<CategoryPage />} />
        <Route path="/category/:categorySlug/:subcategorySlug" element={<SubcategoryPage />} />
        <Route path="/my-portal" element={<MyPortalPage />} />
        <Route path="/schedule" element={<SchedulePage />} />
        <Route
          path="*"
          element={
            <EmptyState
              icon={Compass}
              title="Page not found"
              description="The page you’re looking for doesn’t exist in TechPath. Return home or browse all 10 career categories."
              actions={
                <>
                  <Link to="/" className="btn btn-primary">
                    <Home size={16} aria-hidden="true" />
                    Back to Home
                  </Link>
                  <Link to="/search" className="btn btn-outline">
                    Search TechPath
                  </Link>
                </>
              }
            />
          }
        />
      </Routes>
    </Layout>
  );
}
