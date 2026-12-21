import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { useAuthBootstrap } from './hooks/useAuth.js';
import { useSocketInit } from './hooks/useSocket.js';
import AppRoutes from './routes/AppRoutes.jsx';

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
      <AppRoutes />
    </BrowserRouter>
  );
}
