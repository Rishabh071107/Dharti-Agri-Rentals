import { Loader2 } from 'lucide-react';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  icon: Icon,
  className = '',
  ...props
}) {
  const sizeClass = size === 'sm' ? 'btn--sm' : size === 'lg' ? 'btn--lg' : '';
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`btn btn--${variant} ${sizeClass} ${className}`.trim()}
      {...props}
    >
      {loading ? <Loader2 size={16} className="loader-spinner" /> : Icon ? <Icon size={16} /> : null}
      {children}
    </button>
  );
}
