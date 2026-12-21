import { useRef } from 'react';
import { Clock } from 'lucide-react';
import { inputClassName } from './FormField.jsx';

export default function TimeInput({ className = '', iconClassName = 'h-4 w-4', ...props }) {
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
        type="time"
        className={`time-input-custom ${className || inputClassName} pr-9`}
        {...props}
      />
      <button
        type="button"
        onClick={openPicker}
        aria-label="Open time picker"
        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-500 transition hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400"
      >
        <Clock className={iconClassName} />
      </button>
    </div>
  );
}
