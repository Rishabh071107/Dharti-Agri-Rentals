import FormField from './FormField';

export default function Input({
  id,
  label,
  required = false,
  error,
  hint,
  className = '',
  ...props
}) {
  return (
    <FormField id={id} label={label} required={required} error={error} hint={hint}>
      <input
        id={id}
        required={required}
        className={`input-control ${error ? 'input-control--error' : ''} ${className}`.trim()}
        {...props}
      />
    </FormField>
  );
}
