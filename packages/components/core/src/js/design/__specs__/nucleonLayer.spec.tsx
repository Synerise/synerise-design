import { Popup, PopupContent, PopupTrigger } from '@synerise/nucleon/Popup';
import { act, render, screen } from '@testing-library/react';
import React, { type RefObject, useRef, useState } from 'react';

import { type LayerContainerOptions, useLayerContainer } from '../nucleonLayer';

type ProbeProps = Omit<LayerContainerOptions, 'anchorRef'> & {
  onContainer: (container: RefObject<HTMLElement | null> | undefined) => void;
};

const Probe = ({ onContainer, ...options }: ProbeProps) => {
  const anchorRef = useRef<HTMLButtonElement>(null);
  onContainer(useLayerContainer({ ...options, anchorRef }));
  return (
    <section data-testid="section">
      <button type="button" ref={anchorRef}>
        Anchor
      </button>
    </section>
  );
};

const renderProbe = (options: Omit<ProbeProps, 'onContainer'>) => {
  const result: { container?: RefObject<HTMLElement | null> } = {};
  const view = render(
    <Probe
      {...options}
      onContainer={(container) => {
        result.container = container;
      }}
    />,
  );
  return { ...view, result };
};

describe('useLayerContainer', () => {
  it('gives no container when neither zIndex nor getPopupContainer is set', () => {
    const { result } = renderProbe({ layer: 'popup' });

    expect(result.container).toBeUndefined();
  });

  it('resolves getPopupContainer from the anchor without a zIndex', () => {
    const { result, getByTestId } = renderProbe({
      layer: 'popup',
      getPopupContainer: (anchor) => anchor.parentElement as HTMLElement,
    });

    expect(result.container?.current).toBe(getByTestId('section'));
  });

  it('portals a zIndex into a host in the body that sets the layer property', () => {
    const { result } = renderProbe({ layer: 'tooltip', zIndex: 1200 });
    const host = result.container?.current;

    expect(host?.parentElement).toBe(document.body);
    expect(host).toHaveAttribute('data-ds-layer-host', 'tooltip');
    expect(host?.style.display).toBe('contents');
    expect(host?.style.getPropertyValue('--nc-tooltip-z-index')).toBe('1200');
  });

  it('puts the host inside the resolved container', () => {
    const { result, getByTestId } = renderProbe({
      layer: 'popup',
      zIndex: 5,
      getPopupContainer: (anchor) => anchor.parentElement as HTMLElement,
    });

    expect(result.container?.current?.parentElement).toBe(
      getByTestId('section'),
    );
    expect(
      result.container?.current?.style.getPropertyValue('--nc-popup-z-index'),
    ).toBe('5');
  });

  it('follows a zIndex change and removes the host on unmount', () => {
    const { result, rerender, unmount } = renderProbe({
      layer: 'popup',
      zIndex: 5,
    });
    const host = result.container?.current as HTMLElement;

    rerender(
      <Probe layer="popup" zIndex={7} onContainer={() => undefined} />,
    );
    expect(host.style.getPropertyValue('--nc-popup-z-index')).toBe('7');

    unmount();
    expect(host.isConnected).toBe(false);
  });

  it('keeps an open overlay in the same host across re-renders with an inline getPopupContainer', async () => {
    let bump = () => undefined as void;
    const OpenPopup = () => {
      const [, setCount] = useState(0);
      bump = () => setCount((count) => count + 1);
      const anchorRef = useRef<HTMLButtonElement>(null);
      const container = useLayerContainer({
        layer: 'popup',
        zIndex: 1234,
        getPopupContainer: (anchor) => anchor.parentElement as HTMLElement,
        anchorRef,
      });
      return (
        <section data-testid="section">
          <Popup isOpen>
            <PopupTrigger ref={anchorRef}>Anchor</PopupTrigger>
            <PopupContent container={container}>Body</PopupContent>
          </Popup>
        </section>
      );
    };
    render(<OpenPopup />);
    const body = await screen.findByText('Body');
    const host = screen
      .getByTestId('section')
      .querySelector<HTMLElement>('[data-ds-layer-host]');

    expect(host).toContainElement(body);

    act(() => bump());

    expect(
      document.querySelectorAll('[data-ds-layer-host]'),
    ).toHaveLength(1);
    expect(host?.isConnected).toBe(true);
    expect(host).toContainElement(screen.getByText('Body'));
    expect(host?.style.getPropertyValue('--nc-popup-z-index')).toBe('1234');
  });
});
