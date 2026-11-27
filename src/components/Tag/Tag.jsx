import React from 'react';
import './Tag.css';

/** PDS Tag. A non-interactive status pill. */
export function Tag({ variant = 'neutral', startIcon, endIcon, children, className = '', ...rest }) {
  return (
    <span className={`pds-tag pds-tag--${variant} ${className}`.trim()} {...rest}>
      {startIcon && <span className="pds-tag__icon" aria-hidden="true">{startIcon}</span>}
      <span className="pds-tag__label">{children}</span>
      {endIcon && <span className="pds-tag__icon" aria-hidden="true">{endIcon}</span>}
    </span>
  );
}

export default Tag;
