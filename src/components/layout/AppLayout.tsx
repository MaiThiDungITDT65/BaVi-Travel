import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useDeveloperBHydration } from '../../stores/syncDeveloperBBridge';
import { Header, nav } from './Header';
import { Footer } from './Footer';
import './layout.css';

export { nav };

export function AppLayout() {
  const { pathname } = useLocation();
  useDeveloperBHydration();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
        Bỏ qua điều hướng
      </a>

      <Header />

      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>

      <Footer />
    </>
  );
}
