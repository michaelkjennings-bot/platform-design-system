import React from 'react';
import './Container.css';

/** PDS Container. A bordered surface for grouping content. */
export function Container({
  padding = 'large',
  shadow = false,
  as: Element = 'div',
  children,
  className = '',
  ...rest
}) {
  return (
    <Element
      className={`pds-container pds-container--padding-${padding}${shadow ? ' pds-container--shadow' : ''} ${className}`.trim()}
      {...rest}
    >
      {children}
    </Element>
  );
}

export default Container;
