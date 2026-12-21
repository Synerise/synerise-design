import { useEffect } from 'react';

import { designCompatWarning } from '@synerise/ds-core';

import type { Note } from './NucleonBadge.map';

/** Warns once per prop the adapter dropped or handed to the legacy badge. */
export const useCompatNotes = (notes: Note[]): void => {
  const notesKey = notes.map((note) => note.prop).join('|');
  // biome-ignore lint/correctness/useExhaustiveDependencies: warn once per set of noted props
  useEffect(() => {
    for (const note of notes) {
      designCompatWarning('ds-badge', note.prop, note.message);
    }
  }, [notesKey]);
};
