import { render } from '@testing-library/react';
import React, { type RefObject, useRef } from 'react';

import {
  type DsPlacement,
  toNucleonPosition,
  triggerSet,
  usePopupContainer,
} from '../nucleonPosition';

describe('toNucleonPosition', () => {
  it.each<[DsPlacement, string, string]>([
    ['top', 'top', 'center'],
    ['top-start', 'top', 'start'],
    ['top-end', 'top', 'end'],
    ['bottom', 'bottom', 'center'],
    ['bottom-start', 'bottom', 'start'],
    ['bottom-end', 'bottom', 'end'],
    ['left', 'left', 'center'],
    ['left-start', 'left', 'start'],
    ['left-end', 'left', 'end'],
    ['right', 'right', 'center'],
    ['right-start', 'right', 'start'],
    ['right-end', 'right', 'end'],
    ['topLeft', 'top', 'start'],
    ['topCenter', 'top', 'center'],
    ['topRight', 'top', 'end'],
    ['bottomLeft', 'bottom', 'start'],
    ['bottomCenter', 'bottom', 'center'],
    ['bottomRight', 'bottom', 'end'],
    ['leftTop', 'left', 'start'],
    ['leftBottom', 'left', 'end'],
    ['rightTop', 'right', 'start'],
    ['rightBottom', 'right', 'end'],
  ])('maps placement %s to side %s, align %s', (placement, side, align) => {
    expect(toNucleonPosition({ placement })).toEqual({
      position: { side, align },
      dropped: [],
    });
  });

  it('gives no keys when nothing is set, so Nucleon keeps its defaults', () => {
    expect(toNucleonPosition({})).toEqual({ position: {}, dropped: [] });
    expect(toNucleonPosition({ offsetConfig: {} })).toEqual({
      position: {},
      dropped: [],
    });
  });

  it.each(['middle', 'top-middle', 'top-start-end', 'toString'])(
    'drops an unknown placement %s',
    (placement) => {
      expect(toNucleonPosition({ placement })).toEqual({
        position: {},
        dropped: ['placement'],
      });
    },
  );

  it('maps the offset axes', () => {
    expect(
      toNucleonPosition({
        placement: 'bottom-start',
        offsetConfig: { mainAxis: 8, crossAxis: 4 },
      }).position,
    ).toEqual({ side: 'bottom', align: 'start', sideOffset: 8, alignOffset: 4 });
  });

  it('prefers alignmentAxis over crossAxis', () => {
    expect(
      toNucleonPosition({
        offsetConfig: { crossAxis: 4, alignmentAxis: 2 },
      }).position,
    ).toEqual({ alignOffset: 2 });
  });

  it('reads a disabled offset as no gap', () => {
    expect(
      toNucleonPosition({ offsetConfig: { enabled: false, mainAxis: 8 } })
        .position,
    ).toEqual({ sideOffset: 0 });
  });

  it('drops an offset function', () => {
    expect(
      toNucleonPosition({ offsetConfig: () => ({ mainAxis: 4 }) }),
    ).toEqual({ position: {}, dropped: ['offsetConfig'] });
  });
});

describe('triggerSet', () => {
  it('reads one trigger or a list', () => {
    expect([...triggerSet('hover', ['click'])]).toEqual(['hover']);
    expect([...triggerSet(['hover', 'focus'], ['click'])]).toEqual([
      'hover',
      'focus',
    ]);
  });

  it('falls back when the trigger is unset or empty', () => {
    expect([...triggerSet(undefined, ['click'])]).toEqual(['click']);
    expect([...triggerSet([], ['hover', 'focus'])]).toEqual([
      'hover',
      'focus',
    ]);
  });
});

describe('usePopupContainer', () => {
  const Probe = ({
    getPopupContainer,
    onContainer,
  }: {
    getPopupContainer?: (anchor: HTMLElement) => HTMLElement;
    onContainer: (container: RefObject<HTMLElement | null> | undefined) => void;
  }) => {
    const anchorRef = useRef<HTMLButtonElement>(null);
    onContainer(usePopupContainer(getPopupContainer, anchorRef));
    return (
      <section data-testid="section">
        <button type="button" ref={anchorRef}>
          Anchor
        </button>
      </section>
    );
  };

  it('resolves the container from the anchor after the commit', () => {
    const getPopupContainer = vi.fn(
      (anchor: HTMLElement) => anchor.parentElement as HTMLElement,
    );
    let container: RefObject<HTMLElement | null> | undefined;
    const { getByTestId, getByRole } = render(
      <Probe
        getPopupContainer={getPopupContainer}
        onContainer={(value) => {
          container = value;
        }}
      />,
    );

    expect(getPopupContainer).toHaveBeenCalledWith(getByRole('button'));
    expect(container?.current).toBe(getByTestId('section'));
  });

  it('gives no container without getPopupContainer', () => {
    let container: RefObject<HTMLElement | null> | undefined = {
      current: null,
    };
    render(
      <Probe
        onContainer={(value) => {
          container = value;
        }}
      />,
    );

    expect(container).toBeUndefined();
  });
});
