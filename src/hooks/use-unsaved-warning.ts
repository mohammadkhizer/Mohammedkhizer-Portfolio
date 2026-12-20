'use client';

import * as React from 'react';

/**
 * Warns the user before leaving the page when there are unsaved changes.
 */
export function useUnsavedChangesWarning(isDirty: boolean) {
  React.useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);
}

