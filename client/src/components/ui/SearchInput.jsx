import { Search } from 'lucide-react';

export default function SearchInput({ value, onChange, placeholder = 'Search...', className = '', ...props }) {
  return (
    <div className={`search-input ${className}`.trim()}>
      <Search size={16} className="search-input__icon" />
      <input
        type="search"
        className="input-control"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        {...props}
      />
    </div>
  );
}
