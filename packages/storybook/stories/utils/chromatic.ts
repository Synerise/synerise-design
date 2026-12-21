/**
 * Spread into a story's `parameters` when another snapshotted story already shows what it renders:
 * a single variant a matrix story covers, or a `play` story whose end state is not visually new.
 * Import it from this file, not the `utils` barrel: TurboSnap re-snapshots every story importing a
 * changed module, and the barrel is imported by nearly all of them.
 */
export const NO_SNAPSHOT = {
  chromatic: { disableSnapshot: true },
} as const;

/**
 * Snapshots a story once per design, for the matrix story of a component that has a Nucleon
 * adapter. Never spread it globally: Chromatic bills every mode as a snapshot.
 */
export const NUCLEON_MODE = {
  chromatic: {
    modes: {
      legacy: { dsDesign: 'legacy' },
      nucleon: { dsDesign: 'nucleon' },
    },
  },
} as const;
