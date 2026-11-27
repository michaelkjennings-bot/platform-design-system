import React from 'react';
import './Button.css';

/** PDS Button. Props mirror the Figma component properties. */
export function Button({
  variant = 'solid',
  disabled = false,
  startIcon,
  endIcon,
  children,
  type = 'button',
  className = '',
  ...rest
}) {
  return (
    <button
      type={type}
      className={`pds-button pds-button--${variant} ${className}`.trim()}
      disabled={disabled}
      {...rest}
    >
      {startIcon && <span className="pds-button__icon" aria-hidden="true">{startIcon}</span>}
      <span className="pds-button__label">{children}</span>
      {endIcon && <span className="pds-button__icon" aria-hidden="true">{endIcon}</span>}
    </button>
  );
}

export default Button;
