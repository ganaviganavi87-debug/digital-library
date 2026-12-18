import React from 'react';
import { useLibrary } from '../context/LibraryContext';

export const Toast: React.FC = () => {
  const { toastMessage } = useLibrary();

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-gutter-lg right-gutter-lg z-50 bg-light-primary text-light-on-primary px-gutter-lg py-gutter-md rounded-md shadow-lg flex items-center gap-gutter-sm border border-light-primary-container transition-opacity duration-150"
    >
      <span className="material-symbols-outlined" aria-hidden="true">
        check_circle
      </span>
      <span className="font-body text-label-lg">{toastMessage}</span>
    </div>
  );
};
