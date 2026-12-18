import React, { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
  iconName?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover object-center',
  fallbackTitle,
  fallbackSubtitle,
  iconName = 'menu_book',
}) => {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        className="w-full h-full bg-gradient-to-br from-light-surface-container-low via-light-secondary-container/40 to-light-surface-container flex flex-col items-center justify-center p-gutter-md text-center"
        role="img"
        aria-label={alt}
      >
        <span
          className="material-symbols-outlined text-light-primary text-3xl mb-gutter-xs"
          aria-hidden="true"
        >
          {iconName}
        </span>
        {fallbackTitle && (
          <span className="font-headline text-label-lg text-light-on-surface line-clamp-2">
            {fallbackTitle}
          </span>
        )}
        {fallbackSubtitle && (
          <span className="font-body text-label-sm text-light-on-surface-variant mt-gutter-xs line-clamp-1">
            {fallbackSubtitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setErrored(true)}
    />
  );
};
