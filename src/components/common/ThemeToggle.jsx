import { Moon, Sun } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleTheme } from '../../store/slices/uiSlice.js';

export default function ThemeToggle({ variant = 'default' }) {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.ui.theme);

  const buttonClasses =
    variant === 'floating'
      ? 'h-10 w-10 rounded-full border-slate-200/90 bg-white/90 shadow-lg shadow-slate-900/15 backdrop-blur-md hover:scale-105 hover:bg-white sm:h-11 sm:w-11 dark:border-slate-700/90 dark:bg-slate-900/90 dark:shadow-black/40 dark:hover:bg-slate-800'
      : 'h-9 w-9 rounded-xl border-slate-200 bg-white hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700';

  return (
    <button
      type="button"
      onClick={() => dispatch(toggleTheme())}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className={`inline-flex items-center justify-center border text-slate-600 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white ${buttonClasses}`}
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
