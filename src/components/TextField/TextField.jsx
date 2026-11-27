import React, { useId } from 'react';
import { CircleAlert } from 'lucide-react';
import './TextField.css';

/** PDS Text Field. Pass `error` (a string) to show the error state. */
export function TextField({
  label,
  placeholder,
  helper,
  error,
  endIcon,
  disabled = false,
  value,
  onChange,
  id,
  type = 'text',
  className = '',
  ...rest
}) {
  const autoId = useId();
  const inputId = id || `pds-field-${autoId}`;
  const messageId = `${inputId}-message`;
  const message = error || helper;
  const hasError = Boolean(error);

  return (
    <div
      className={`pds-text-field${hasError ? ' pds-text-field--error' : ''}${disabled ? ' pds-text-field--disabled' : ''} ${className}`.trim()}
    >
      <label className="pds-text-field__label" htmlFor={inputId}>{label}</label>
      <div className="pds-text-field__control">
        <input
          id={inputId}
          type={type}
          className="pds-text-field__input"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          aria-invalid={hasError || undefined}
          aria-describedby={message ? messageId : undefined}
          {...rest}
        />
        {endIcon && <span className="pds-text-field__end-icon" aria-hidden="true">{endIcon}</span>}
      </div>
      {message && (
        <p id={messageId} className="pds-text-field__message">
          {hasError && <CircleAlert className="pds-text-field__message-icon" aria-hidden="true" />}
          <span>{message}</span>
        </p>
      )}
    </div>
  );
}

export default TextField;
