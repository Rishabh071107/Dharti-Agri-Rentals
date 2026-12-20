import { Children, isValidElement, useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Plus, Search, X } from 'lucide-react';
import FormField from './FormField';

export default function Select({
  id,
  label,
  required = false,
  error,
  hint,
  options = [],
  placeholder,
  allowCustom = true,
  className = '',
  value = '',
  onChange,
  disabled = false,
  children,
  ...props
}) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  const normalizedOptions = useMemo(() => {
    const list = [...options];
    if (children) {
      Children.forEach(children, (child) => {
        if (isValidElement(child) && child.type === 'option') {
          list.push({
            value: child.props.value ?? '',
            label:
              typeof child.props.children === 'string'
                ? child.props.children
                : String(child.props.children ?? child.props.value ?? ''),
          });
        }
      });
    }
    if (placeholder) {
      const hasEmpty = list.some((opt) => String(opt.value) === '');
      if (!hasEmpty) {
        return [{ value: '', label: placeholder, isPlaceholder: true }, ...list];
      }
    }
    return list;
  }, [options, children, placeholder]);

  const filteredOptions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return normalizedOptions;
    return normalizedOptions.filter((opt) =>
      String(opt.label ?? '')
        .toLowerCase()
        .includes(q)
    );
  }, [normalizedOptions, searchTerm]);

  const selectedOption = useMemo(
    () => normalizedOptions.find((opt) => String(opt.value) === String(value ?? '')) || null,
    [normalizedOptions, value]
  );

  const trimmedSearch = searchTerm.trim();
  const hasExactMatch = useMemo(() => {
    if (!trimmedSearch) return true;
    const lower = trimmedSearch.toLowerCase();
    return normalizedOptions.some(
      (opt) =>
        String(opt.label ?? '').toLowerCase() === lower ||
        String(opt.value ?? '').toLowerCase() === lower
    );
  }, [normalizedOptions, trimmedSearch]);

  const showCustomOption = allowCustom && Boolean(trimmedSearch) && !hasExactMatch;

  useEffect(() => {
    if (!open) {
      setSearchTerm('');
      return;
    }
    setHighlightedIndex(0);
    const timer = setTimeout(() => {
      searchInputRef.current?.focus();
    }, 0);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open]);

  function selectValue(nextVal) {
    if (disabled) return;
    onChange?.({
      target: {
        value: nextVal,
        id,
        name: props.name,
      },
    });
    setOpen(false);
  }

  function handleTriggerKeyDown(e) {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  function handleSearchKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length === 0 ? 0 : (prev + 1) % filteredOptions.length
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length === 0
          ? 0
          : (prev - 1 + filteredOptions.length) % filteredOptions.length
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredOptions[highlightedIndex]) {
        selectValue(filteredOptions[highlightedIndex].value);
      } else if (showCustomOption) {
        selectValue(trimmedSearch);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    }
  }

  const hasCustomValue = !selectedOption && String(value ?? '').trim() !== '';
  const displayText = selectedOption
    ? selectedOption.label
    : hasCustomValue
    ? String(value)
    : placeholder || 'Select...';
  const isPlaceholderShown =
    (!selectedOption && !hasCustomValue) ||
    (selectedOption?.isPlaceholder && String(value ?? '') === '');

  return (
    <FormField id={id} label={label} required={required} error={error} hint={hint}>
      <div className="searchable-select" ref={containerRef}>
        {required && (
          <input
            type="text"
            tabIndex={-1}
            aria-hidden="true"
            required
            value={value ?? ''}
            onChange={() => {}}
            className="searchable-select__native-required"
          />
        )}
        <div
          id={id}
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={props['aria-label'] || label || placeholder || 'Select option'}
          className={`select-control searchable-select__trigger ${
            error ? 'select-control--error' : ''
          } ${open ? 'searchable-select__trigger--open' : ''} ${
            disabled ? 'searchable-select__trigger--disabled' : ''
          } ${className}`.trim()}
          style={props.style}
          onClick={() => !disabled && setOpen((prev) => !prev)}
          onKeyDown={handleTriggerKeyDown}
        >
          <span
            className={`searchable-select__value ${
              isPlaceholderShown ? 'searchable-select__value--placeholder' : ''
            }`}
          >
            {displayText}
          </span>
          <span className="searchable-select__trigger-actions">
            {String(value ?? '') !== '' && !disabled && (
              <button
                type="button"
                className="searchable-select__trigger-clear"
                aria-label={`Clear ${label || 'selection'}`}
                title="Clear"
                onClick={(e) => {
                  e.stopPropagation();
                  selectValue('');
                }}
              >
                <X size={14} />
              </button>
            )}
            <ChevronDown
              size={16}
              className={`searchable-select__chevron ${open ? 'searchable-select__chevron--open' : ''}`}
            />
          </span>
        </div>

        {open && (
          <div className="searchable-select__menu" role="listbox" aria-labelledby={id}>
            <div className="searchable-select__search-wrap">
              <Search size={14} className="searchable-select__search-icon" />
              <input
                ref={searchInputRef}
                type="text"
                className="searchable-select__search-input"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setHighlightedIndex(0);
                }}
                onKeyDown={handleSearchKeyDown}
              />
              {searchTerm && (
                <button
                  type="button"
                  className="searchable-select__clear-btn"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchTerm('');
                    searchInputRef.current?.focus();
                  }}
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="searchable-select__options">
              {filteredOptions.length === 0 && !showCustomOption ? (
                <div className="searchable-select__empty">No matching options</div>
              ) : (
                <>
                  {filteredOptions.map((opt, idx) => {
                    const isSelected = String(opt.value) === String(value ?? '');
                    const isHighlighted = idx === highlightedIndex;
                    return (
                      <button
                        key={`${String(opt.value)}-${idx}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`searchable-select__option ${
                          isSelected ? 'searchable-select__option--selected' : ''
                        } ${isHighlighted ? 'searchable-select__option--highlighted' : ''}`}
                        onMouseEnter={() => setHighlightedIndex(idx)}
                        onClick={() => selectValue(opt.value)}
                      >
                        <span className="searchable-select__option-label">{opt.label}</span>
                        {isSelected && <Check size={14} className="searchable-select__check" />}
                      </button>
                    );
                  })}
                  {showCustomOption && (
                    <button
                      type="button"
                      role="option"
                      aria-selected={false}
                      className="searchable-select__option searchable-select__option--custom"
                      onClick={() => selectValue(trimmedSearch)}
                    >
                      <span className="searchable-select__option-label">
                        <Plus size={13} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
                        Use "{trimmedSearch}"
                      </span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </FormField>
  );
}
