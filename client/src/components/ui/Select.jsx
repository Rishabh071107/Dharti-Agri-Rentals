import FormField from './FormField';

export default function Select({
  id,
  label,
  required = false,
  error,
  hint,
  options = [],
  placeholder,
  className = '',
  children,
  ...props
}) {
  return (
    <FormField id={id} label={label} required={required} error={error} hint={hint}>
      <select
        id={id}
        required={required}
        className={`select-control ${error ? 'select-control--error' : ''} ${className}`.trim()}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
        {children}
      </select>
    </FormField>
  );
}
