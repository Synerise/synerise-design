import React, { type CSSProperties, forwardRef } from 'react';

import { useDesign } from '../../../DSProvider/ThemeProvider/DesignContext';
import { checkDesignContract } from '../checkDesignContract';

type Props = {
  label: string;
  className?: string;
  style?: CSSProperties;
  'data-testid'?: string;
};

const Kept = forwardRef<HTMLButtonElement, Props>(
  ({ label, className, ...rest }, ref) => (
    <button ref={ref} className={`ds-probe ${className ?? ''}`} {...rest}>
      <span data-testid="ds-probe-label">{label}</span>
    </button>
  ),
);

const DropsClassUnderNucleon = forwardRef<HTMLButtonElement, Props>(
  ({ label, className, ...rest }, ref) => {
    const design = useDesign();
    return (
      <button
        ref={ref}
        className={design === 'nucleon' ? 'probe' : `ds-probe ${className ?? ''}`}
        {...rest}
      >
        {label}
      </button>
    );
  },
);

describe('checkDesignContract', () => {
  it('reports nothing for a component that keeps the contract', () => {
    expect(
      checkDesignContract({
        name: 'probe',
        Component: Kept,
        props: { label: 'Save' },
        builtInTestIds: ['ds-probe-label'],
      }),
    ).toEqual([]);
  });

  it('reports each broken rule with the design it broke in', () => {
    const violations = checkDesignContract({
      name: 'probe',
      Component: DropsClassUnderNucleon,
      props: { label: 'Save' },
      statics: ['Group'],
    });

    expect(violations).toEqual([
      'static member Group is missing',
      '[nucleon] the root lacks the ds-probe class',
      '[nucleon] className does not reach the root',
      '[nucleon] a styled() override does not reach the root',
    ]);
  });
});
