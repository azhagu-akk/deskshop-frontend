import { useRef } from 'react';
import CalendarIcon from './CalendarIcon.jsx';
import { inputClassName } from './FormField.jsx';

export default function DateInput({ className = '', iconClassName = 'h-4 w-4', ...props }) {
  const inputRef = useRef(null);

  const openPicker = () => {
    const el = inputRef.current;
    if (!el) return;
    if (typeof el.showPicker === 'function') {
      try {
        el.showPicker();
        return;
      } catch (_err) {
        // Fallback to focus if showPicker is blocked
      }
    }
    el.focus();
  };

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="date"
        className={`date-input-custom ${className || inputClassName} pr-10`}
        {...props}
      />
      <button
        type="button"
        onClick={openPicker}
        aria-label="Open date picker"
        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-500 transition hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400"
      >
        <CalendarIcon className={iconClassName} />
      </button>
    </div>
  );
}
