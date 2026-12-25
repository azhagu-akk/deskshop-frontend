import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { BrowserRouter, useLocation } from 'react-router-dom';
import FloatingControls from './components/common/FloatingControls.jsx';
import { useAuthBootstrap } from './hooks/useAuth.js';
import { useSocketInit } from './hooks/useSocket.js';
import AppRoutes from './routes/AppRoutes.jsx';

function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, search]);

  return null;
}

export default function App() {
  const theme = useSelector((state) => state.ui.theme);

  useAuthBootstrap();
  useSocketInit();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppRoutes />
      <FloatingControls />
    </BrowserRouter>
  );
}
