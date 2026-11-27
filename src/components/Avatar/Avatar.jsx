import React, { useState } from 'react';
import { User } from 'lucide-react';
import './Avatar.css';

/**
 * PDS Avatar. Display is picked from what you pass:
 * `src` (image) > `initials` > `icon` (Lucide User by default).
 */
export function Avatar({ size = 'sm', initials, src, icon, alt, className = '', ...rest }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = src && !imgFailed;
  const display = showImage ? 'image' : initials ? 'initials' : 'icon';
  const name = alt || initials || undefined;

  return (
    <span
      className={`pds-avatar pds-avatar--${size} pds-avatar--${display} ${className}`.trim()}
      role={showImage ? undefined : 'img'}
      aria-label={showImage ? undefined : name}
      aria-hidden={!showImage && !name ? true : undefined}
      {...rest}
    >
      {showImage && (
        <img className="pds-avatar__image" src={src} alt={alt || ''} onError={() => setImgFailed(true)} />
      )}
      {display === 'initials' && <span aria-hidden="true">{initials}</span>}
      {display === 'icon' && (
        <span className="pds-avatar__icon" aria-hidden="true">{icon || <User />}</span>
      )}
    </span>
  );
}

export default Avatar;
