import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';

/* --------------------------------------------------------------------------
   Input
   -------------------------------------------------------------------------- */
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
  leftIcon?: ReactNode;
}

export function Input({
  label,
  hint,
  error,
  leftIcon,
  id,
  className = '',
  disabled = false,
  ...rest
}: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`bv-field ${error ? 'has-error' : ''} ${disabled ? 'is-disabled' : ''} ${className}`.trim()}>
      <label className="bv-label" htmlFor={inputId}>
        {label}
      </label>
      <div className="bv-input-wrap">
        {leftIcon && (
          <span className="bv-input-icon" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={`bv-input ${leftIcon ? 'has-left-icon' : ''}`}
          {...rest}
        />
      </div>
      {hint && !error && (
        <p id={hintId} className="bv-field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="bv-field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
   Select
   -------------------------------------------------------------------------- */
export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  placeholder?: string;
  hint?: string;
  error?: string;
}

export function Select({
  label,
  options,
  placeholder,
  hint,
  error,
  id,
  className = '',
  disabled = false,
  ...rest
}: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const hintId = hint ? `${selectId}-hint` : undefined;
  const errorId = error ? `${selectId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`bv-field ${error ? 'has-error' : ''} ${disabled ? 'is-disabled' : ''} ${className}`.trim()}>
      <label className="bv-label" htmlFor={selectId}>
        {label}
      </label>
      <div className="bv-select-wrap">
        <select
          id={selectId}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className="bv-select"
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className="bv-select-chevron" aria-hidden="true" />
      </div>
      {hint && !error && (
        <p id={hintId} className="bv-field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="bv-field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
