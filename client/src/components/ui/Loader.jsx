import { Loader2 } from 'lucide-react';

export default function Loader({ label = 'Loading...' }) {
  return (
    <div className="loader-wrap" role="status" aria-live="polite">
      <Loader2 size={24} className="loader-spinner" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
