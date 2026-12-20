import { X } from 'lucide-react';
import FormField from './FormField';

const TYPES_WITHOUT_CLEAR = new Set(['date', 'time', 'datetime-local', 'file', 'hidden', 'checkbox', 'radio']);

export default function Input({
  id,
  label,
  required = false,
  error,
  hint,
  className = '',
  ...props
}) {
  const canClear =
    !props.disabled &&
    !props.readOnly &&
    !TYPES_WITHOUT_CLEAR.has(props.type) &&
    typeof props.onChange === 'function' &&
    props.value !== undefined &&
    props.value !== null &&
    String(props.value) !== '';

  function handleClear() {
    props.onChange?.({
      target: {
        value: '',
        id,
        name: props.name,
      },
    });
  }

  return (
    <FormField id={id} label={label} required={required} error={error} hint={hint}>
      <div className="input-control-wrap">
        <input
          id={id}
          required={required}
          className={`input-control ${error ? 'input-control--error' : ''} ${
            canClear ? 'input-control--with-clear' : ''
          } ${className}`.trim()}
          {...props}
        />
        {canClear && (
          <button
            type="button"
            className="input-control__clear"
            aria-label={`Clear ${label || props.placeholder || 'input'}`}
            title="Clear"
            onClick={handleClear}
          >
            <X size={14} />
          </button>
        )}
      </div>
    </FormField>
  );
}
