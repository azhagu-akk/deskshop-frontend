import { useAuth } from '../../hooks/useAuth.js';
import NotificationBell from './NotificationBell.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function FloatingControls() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div
      aria-label="Quick controls"
      className="fixed bottom-4 right-4 z-[45] flex flex-col items-center gap-2.5 sm:bottom-6 sm:right-6"
    >
      {isAuthenticated && user && <NotificationBell placement="top" variant="floating" />}
      <ThemeToggle variant="floating" />
    </div>
  );
}
