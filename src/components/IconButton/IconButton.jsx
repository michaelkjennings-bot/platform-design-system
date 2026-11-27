import React from 'react';
import './IconButton.css';

/** PDS Icon Button. `label` becomes the accessible name (aria-label). */
export function IconButton({
  icon,
  label,
  variant = 'ghost',
  shape = 'square',
  disabled = false,
  type = 'button',
  className = '',
  ...rest
}) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`pds-icon-button pds-icon-button--${variant} pds-icon-button--${shape} ${className}`.trim()}
      disabled={disabled}
      {...rest}
    >
      <span className="pds-icon-button__icon" aria-hidden="true">{icon}</span>
    </button>
  );
}

export default IconButton;
