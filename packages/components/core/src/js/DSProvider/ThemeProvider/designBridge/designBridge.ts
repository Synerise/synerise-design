import type { NucleonColorToken } from './nucleonColors';

/**
 * `role`: Nucleon has a token with the same job. `nearest`: the closest Nucleon colour for a job
 * Nucleon does not have (a hover step, a hue it dropped), to be confirmed by UX.
 */
export type BridgeMatch = 'role' | 'nearest';

export type DsColorToken = `--ds-color-${string}`;

export type BridgeEntry = readonly [
  nucleon: NucleonColorToken,
  match: BridgeMatch,
];

/**
 * The semantic colour tokens of the DS, each redirected to a Nucleon token under
 * `design="nucleon"`. Module tokens (`--ds-<component>-*`) follow through their var() chain.
 * A token left out keeps its legacy value: the custom and ordered colours, the translucent
 * fills, and the grey steps Nucleon has no token for, whose legacy greys are Nucleon's ramp.
 */
export const DESIGN_BRIDGE: Readonly<Record<DsColorToken, BridgeEntry>> = {
  '--ds-color-background-base-default': ['background', 'role'],
  '--ds-color-background-base-defaulthover': ['subtle', 'nearest'],
  '--ds-color-background-base-subtle': ['subtle', 'role'],
  '--ds-color-background-base-subtlehover': ['accent', 'nearest'],
  '--ds-color-background-base-muted': ['muted', 'role'],
  '--ds-color-background-base-disabled': ['muted', 'nearest'],
  '--ds-color-background-brand-subtle': ['info-soft', 'nearest'],
  '--ds-color-background-brand-solid': ['primary', 'role'],
  '--ds-color-background-brand-solidhover': ['primary', 'nearest'],
  '--ds-color-background-brand-solidactive': ['primary', 'nearest'],
  '--ds-color-background-success-subtle': ['success-soft', 'role'],
  '--ds-color-background-success-solid': ['success', 'role'],
  '--ds-color-background-success-solidhover': ['success', 'nearest'],
  '--ds-color-background-success-solidactive': ['success', 'nearest'],
  '--ds-color-background-warning-subtle': ['warning-soft', 'role'],
  '--ds-color-background-warning-solid': ['warning', 'role'],
  '--ds-color-background-warning-solidhover': ['warning', 'nearest'],
  '--ds-color-background-warning-solidactive': ['warning', 'nearest'],
  '--ds-color-background-danger-subtle': ['destructive-soft', 'role'],
  '--ds-color-background-danger-solid': ['destructive', 'role'],
  '--ds-color-background-danger-solidhover': ['destructive', 'nearest'],
  '--ds-color-background-danger-solidactive': ['destructive', 'nearest'],
  '--ds-color-background-neutral-subtle': ['subtle', 'role'],
  '--ds-color-background-neutral-solid': ['tooltip', 'nearest'],
  '--ds-color-background-neutral-solidhover': ['tooltip', 'nearest'],
  '--ds-color-background-neutral-solidactive': ['tooltip', 'nearest'],
  '--ds-color-background-overlay-default': ['scrim', 'role'],
  '--ds-color-background-entity-subtle': ['entity-event-soft', 'nearest'],
  '--ds-color-background-entity-solid': ['entity-event', 'nearest'],
  '--ds-color-background-entity-solidhover': ['entity-event', 'nearest'],
  '--ds-color-background-entity-solidactive': ['entity-event', 'nearest'],
  '--ds-color-background-ai-solid': ['ai', 'role'],

  '--ds-color-text-base-default': ['foreground', 'role'],
  '--ds-color-text-base-subtle': ['foreground-secondary', 'role'],
  '--ds-color-text-base-muted': ['muted-foreground', 'role'],
  '--ds-color-text-base-disabled': ['foreground-placeholder', 'nearest'],
  '--ds-color-text-base-onsolid': ['primary-foreground', 'role'],
  '--ds-color-text-brand-default': ['link', 'role'],
  '--ds-color-text-brand-defaulthover': ['link', 'nearest'],
  '--ds-color-text-brand-onsolid': ['primary-foreground', 'role'],
  '--ds-color-text-success-default': ['success', 'role'],
  '--ds-color-text-success-onsolid': ['success-foreground', 'role'],
  '--ds-color-text-warning-default': ['warning', 'role'],
  '--ds-color-text-warning-onsolid': ['warning-foreground', 'role'],
  '--ds-color-text-danger-default': ['destructive', 'role'],
  '--ds-color-text-danger-onsolid': ['destructive-foreground', 'role'],
  '--ds-color-text-neutral-default': ['foreground-placeholder', 'nearest'],
  '--ds-color-text-neutral-onsolid': ['tooltip-foreground', 'nearest'],
  '--ds-color-text-entity-default': ['entity-event', 'nearest'],

  '--ds-color-icon-base-default': ['muted-foreground', 'role'],
  '--ds-color-icon-base-defaulthover': ['foreground-secondary', 'nearest'],
  '--ds-color-icon-base-strong': ['foreground', 'role'],
  '--ds-color-icon-base-subtle': ['foreground-placeholder', 'nearest'],
  '--ds-color-icon-base-onsolid': ['primary-foreground', 'role'],
  '--ds-color-icon-brand-default': ['link', 'nearest'],
  '--ds-color-icon-brand-defaulthover': ['link', 'nearest'],
  '--ds-color-icon-brand-onsolid': ['primary-foreground', 'role'],
  '--ds-color-icon-success-default': ['success', 'role'],
  '--ds-color-icon-success-defaulthover': ['success', 'nearest'],
  '--ds-color-icon-success-onsolid': ['success-foreground', 'role'],
  '--ds-color-icon-warning-default': ['warning', 'role'],
  '--ds-color-icon-warning-defaulthover': ['warning', 'nearest'],
  '--ds-color-icon-warning-onsolid': ['warning-foreground', 'role'],
  '--ds-color-icon-danger-default': ['destructive', 'role'],
  '--ds-color-icon-danger-defaulthover': ['destructive', 'nearest'],
  '--ds-color-icon-danger-onsolid': ['destructive-foreground', 'role'],
  '--ds-color-icon-neutral-default': ['foreground-placeholder', 'nearest'],
  '--ds-color-icon-neutral-onsolid': ['tooltip-foreground', 'nearest'],
  '--ds-color-icon-entity-default': ['entity-event', 'nearest'],
  '--ds-color-icon-ai-default': ['ai', 'role'],

  '--ds-color-border-base-default': ['border', 'role'],
  '--ds-color-border-base-subtle': ['border', 'nearest'],
  '--ds-color-border-base-strong': ['input', 'role'],
  '--ds-color-border-base-disabled': ['border', 'nearest'],
  '--ds-color-border-base-onsolid': ['background', 'nearest'],
  '--ds-color-border-brand-default': ['ring', 'role'],
  '--ds-color-border-success-default': ['success', 'role'],
  '--ds-color-border-success-subtle': ['success-soft', 'nearest'],
  '--ds-color-border-warning-default': ['warning', 'role'],
  '--ds-color-border-warning-subtle': ['warning-soft', 'nearest'],
  '--ds-color-border-danger-default': ['destructive', 'role'],
  '--ds-color-border-danger-subtle': ['destructive-soft', 'nearest'],
  '--ds-color-border-entity-default': ['entity-event', 'nearest'],
  '--ds-color-border-entity-subtle': ['entity-event-soft', 'nearest'],

  '--ds-color-focus-base-default': ['ring', 'role'],
  '--ds-color-focus-base-strong': ['ring', 'nearest'],
};
