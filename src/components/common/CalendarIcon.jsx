import { Calendar } from 'lucide-react';

export function CalendarIcon({ className = 'h-4 w-4', strokeWidth = 2, ...props }) {
  return <Calendar className={className} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
}

export default CalendarIcon;
