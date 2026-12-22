import { createContext } from 'react';

export type SelectRadio = (nativeEvent: Event) => void;

export type NucleonRadioGroupContextValue = {
  /**
   * A radio registers how it selects itself under its key; the group calls it when Nucleon reports
   * that key, so the radio builds its own change event and its onChange runs before the group's.
   */
  register: (key: string, select: SelectRadio) => () => void;
};

/** Provided by the Nucleon `Radio.Group`; `null` outside one. */
export const NucleonRadioGroupContext =
  createContext<NucleonRadioGroupContextValue | null>(null);

/** True inside a Nucleon button group: a `Radio.Button` there renders a segment Toggle. */
export const NucleonRadioButtonGroupContext = createContext(false);
