import FormField from './FormField';

export default function Textarea({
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
      <textarea
        id={id}
        required={required}
        className={`textarea-control ${error ? 'textarea-control--error' : ''} ${className}`.trim()}
        {...props}
      />
    </FormField>
  );
}
