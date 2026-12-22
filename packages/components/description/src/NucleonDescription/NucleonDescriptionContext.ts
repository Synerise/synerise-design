import { createContext, useContext } from 'react';

import type { PropertyListLabels } from '@synerise/nucleon/PropertyList';

import type { ListLayout } from './NucleonDescription.map';

/** What a row rendering its own PropertyList takes from its Description. */
export type NucleonDescriptionContextValue = {
  layout: ListLayout;
  defaultLabels: PropertyListLabels;
};

export const NucleonDescriptionContext =
  createContext<NucleonDescriptionContextValue | null>(null);

export const useNucleonDescription = () =>
  useContext(NucleonDescriptionContext);
