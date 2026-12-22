import React, {
  forwardRef,
  type ReactElement,
  type Ref,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { fireEvent, screen } from '@testing-library/react';

import { useDesign } from '@synerise/ds-core';
import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import Slider from '../../index';
import type {
  AllocationVariant,
  SliderProps,
} from '../../Slider.types';
import {
  MAPPING,
  needsLegacySlider,
  placeMarks,
  seedValue,
  sliderSize,
  toneForColor,
  toTones,
} from '../NucleonSlider.map';

const LABEL = 'Strength';
const DESCRIPTION = 'How strongly the rule applies';

const renderNucleon = (node: ReactElement) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const root = (container: HTMLElement) =>
  container.querySelector('.ds-slider') as HTMLElement;
const nucleonSlider = (container: HTMLElement) =>
  container.querySelector('[data-slot="slider"]') as HTMLElement;
const thumbInputs = () =>
  screen.getAllByRole('slider', { hidden: true }) as HTMLInputElement[];

const DesignProbe = () => <span data-testid="probe">{useDesign()}</span>;

const setRef = (ref: Ref<Element>, element: Element | null) => {
  if (typeof ref === 'function') {
    ref(element);
  } else if (ref) {
    (ref as { current: Element | null }).current = element;
  }
};

/**
 * Slider takes no ref in either design, so this points one at the root it renders, letting
 * checkDesignContract check the root class, the same root after a re-render and the built-in ids.
 */
const SliderWithRootRef = forwardRef<Element, SliderProps>((props, ref) => {
  const holder = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    setRef(ref, holder.current?.firstElementChild ?? null);
  });
  return (
    <span ref={holder} style={{ display: 'contents' }}>
      <Slider {...props} />
    </span>
  );
});

// Slider has no className, style or data-testid prop in either design (so styled() cannot reach
// it either), and the legacy root has no ds-* class: only those checks cannot apply.
const NOT_IN_THE_API = [
  'className does not reach the root',
  'style does not reach the root',
  'data-testid does not reach the root',
  'a styled() override does not reach the root',
  '[legacy] the root lacks the ds-slider class',
];

describe('Slider design contract', () => {
  it('keeps one root across re-renders, with ds-slider under Nucleon', () => {
    expect(
      checkDesignContract({
        name: 'slider',
        Component: SliderWithRootRef,
        props: { label: LABEL, value: 30 } as SliderProps,
      }).filter(
        (violation) => !NOT_IN_THE_API.some((skip) => violation.endsWith(skip)),
      ),
    ).toEqual([]);
  });
});

describe('Slider design switch', () => {
  it('renders the legacy slider under the legacy design', () => {
    const { container } = renderWithProvider(<Slider value={30} />);

    expect(screen.getByTestId('ds-slider-handle')).toBeInTheDocument();
    expect(container.querySelector('[data-slot]')).toBeNull();
  });

  it('renders a Nucleon Slider under the Nucleon design', () => {
    const { container } = renderNucleon(<Slider value={30} />);

    expect(root(container)).toContainElement(nucleonSlider(container));
    expect(screen.queryByTestId('ds-slider-handle')).toBeNull();
    expect(thumbInputs()[0]).toHaveAttribute('aria-valuenow', '30');
  });
});

describe('NucleonSlider value', () => {
  it('starts at 50 without a value, and a range at [min, max]', () => {
    renderNucleon(<Slider />);
    expect(thumbInputs()[0]).toHaveAttribute('aria-valuenow', '50');
  });

  it('starts an empty range at its ends', () => {
    renderNucleon(<Slider range min={10} max={20} value={[]} />);
    expect(thumbInputs().map((input) => input.value)).toEqual(['10', '20']);
  });

  it('moves on the keyboard and reports onChange and onAfterChange', () => {
    const onChange = vi.fn();
    const onAfterChange = vi.fn();
    renderNucleon(
      <Slider value={30} onChange={onChange} onAfterChange={onAfterChange} />,
    );

    fireEvent.keyDown(thumbInputs()[0], { key: 'ArrowRight' });

    expect(onChange).toHaveBeenLastCalledWith(31);
    expect(onAfterChange).toHaveBeenLastCalledWith(31);
    expect(thumbInputs()[0]).toHaveAttribute('aria-valuenow', '31');
  });

  it('keeps moving when the parent only listens to onAfterChange', () => {
    const onAfterChange = vi.fn();
    renderNucleon(<Slider value={30} onAfterChange={onAfterChange} />);

    fireEvent.keyDown(thumbInputs()[0], { key: 'ArrowRight' });
    fireEvent.keyDown(thumbInputs()[0], { key: 'ArrowRight' });

    expect(thumbInputs()[0]).toHaveAttribute('aria-valuenow', '32');
  });

  it('reports a range as a plain array', () => {
    const onChange = vi.fn();
    renderNucleon(<Slider range value={[20, 60]} onChange={onChange} />);

    fireEvent.keyDown(thumbInputs()[1], { key: 'ArrowLeft' });

    expect(onChange).toHaveBeenLastCalledWith([20, 59]);
    expect(Array.isArray(onChange.mock.calls[0][0])).toBe(true);
  });

  it('follows a new value from the parent, and keeps its own on an equal one', () => {
    const Controlled = () => {
      const [value, setValue] = useState([10, 40]);
      return (
        <>
          <Slider range value={value} />
          <button type="button" onClick={() => setValue([10, 40])}>
            same
          </button>
          <button type="button" onClick={() => setValue([25, 75])}>
            new
          </button>
        </>
      );
    };
    renderNucleon(<Controlled />);

    fireEvent.keyDown(thumbInputs()[0], { key: 'ArrowRight' });
    fireEvent.click(screen.getByText('same'));
    expect(thumbInputs()[0]).toHaveAttribute('aria-valuenow', '11');

    fireEvent.click(screen.getByText('new'));
    expect(thumbInputs().map((input) => input.value)).toEqual(['25', '75']);
  });

  it('disables the slider', () => {
    const { container } = renderNucleon(<Slider value={30} disabled />);
    expect(nucleonSlider(container)).toHaveAttribute('data-disabled');
    expect(thumbInputs()[0]).toBeDisabled();
  });
});

describe('NucleonSlider content', () => {
  it('names the thumbs by the label', () => {
    const { container } = renderNucleon(<Slider value={30} label={LABEL} />);
    const label = container.querySelector(
      '[data-slot="slider-label"]',
    ) as HTMLElement;

    expect(label).toHaveTextContent(LABEL);
    expect(thumbInputs()[0]).toHaveAttribute('aria-labelledby', label.id);
  });

  it('shows the description under the slider and describes it', () => {
    const { container } = renderNucleon(
      <Slider value={30} description={DESCRIPTION} />,
    );
    const description = screen.getByText(DESCRIPTION);

    expect(description).toHaveAttribute('data-slot', 'description');
    expect(nucleonSlider(container)).toHaveAttribute(
      'aria-describedby',
      description.id,
    );
  });

  it('gives thick the md size and a plain slider sm', () => {
    const { container, unmount } = renderNucleon(<Slider value={30} thick />);
    expect(nucleonSlider(container)).toHaveAttribute('data-size', 'md');
    unmount();

    const plain = renderNucleon(<Slider value={30} />);
    expect(nucleonSlider(plain.container)).toHaveAttribute('data-size', 'sm');
  });

  it("shows Nucleon's thumb values without a tipFormatter, and none with false", () => {
    const { container, unmount } = renderNucleon(<Slider value={30} />);
    expect(
      container.querySelector('[data-slot="slider-thumb-value"]'),
    ).toHaveTextContent('30');
    unmount();

    const hidden = renderNucleon(<Slider value={30} tipFormatter={false} />);
    expect(
      hidden.container.querySelector('[data-slot="slider-thumb-value"]'),
    ).toBeNull();
    expect(screen.queryByTestId('ds-slider-values')).toBeNull();
  });

  it("shows a tipFormatter's nodes under the thumbs, and its strings as value text", () => {
    renderNucleon(
      <Slider
        range
        value={[6, 18]}
        min={0}
        max={24}
        tipFormatter={(value) => `${value}:00`}
      />,
    );

    const values = screen.getByTestId('ds-slider-values');
    expect(values).toHaveTextContent('6:00');
    expect(values).toHaveTextContent('18:00');
    expect(values).toHaveAttribute('aria-hidden', 'true');
    expect(
      (values.children[1] as HTMLElement).style.getPropertyValue('--slider-at'),
    ).toBe('0.75');
    expect(thumbInputs()[0]).toHaveAttribute('aria-valuetext', '6:00');
  });

  it('keeps a node from tipFormatter out of the value text', () => {
    renderNucleon(
      <Slider value={40} tipFormatter={(value) => <b>{value}%</b>} />,
    );

    expect(screen.getByTestId('ds-slider-values')).toHaveTextContent('40%');
    expect(thumbInputs()[0]).not.toHaveAttribute('aria-valuetext', '40%');
  });

  it('renders every mark, the end ones aligned to the track ends', () => {
    renderNucleon(
      <Slider
        value={0.5}
        min={0}
        max={1}
        step={0.1}
        marks={{
          0: 'Low',
          0.5: { label: 'Normal', style: { fontWeight: 600 } },
          100: 'High',
        }}
      />,
    );

    const marks = screen.getByTestId('ds-slider-marks');
    expect(screen.getByText('Low')).toHaveAttribute('data-edge', 'start');
    expect(screen.getByText('High')).toHaveAttribute('data-edge', 'end');
    const normal = screen.getByText('Normal');
    expect(normal).not.toHaveAttribute('data-edge');
    expect(normal.style.fontWeight).toBe('600');
    expect(normal.style.getPropertyValue('--slider-at')).toBe('0.5');
    expect(marks).toContainElement(normal);
  });

  it('maps track colours to tones, primary by default', () => {
    const { container, unmount } = renderNucleon(
      <Slider value={30} tracksColorMap={{ 0: 'red-600' }} />,
    );
    expect(
      container.querySelector('[data-slot="slider-indicator"]'),
    ).toHaveAttribute('data-tone', 'destructive');
    unmount();

    const plain = renderNucleon(<Slider range value={[10, 20, 30]} />);
    const segments = plain.container.querySelectorAll(
      '[data-slot="slider-segment"]',
    );
    expect([...segments].map((s) => s.getAttribute('data-tone'))).toEqual([
      'primary',
      'primary',
    ]);
  });

  it('warns once for a colour with no tone and for dots', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderNucleon(
      <Slider value={30} dots tracksColorMap={{ 0: 'grey-600' }} />,
    );

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Slider dots'));
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('Slider tracksColorMap: no Nucleon tone matches grey-600'),
    );
    expect(screen.queryByTestId('ds-slider-dots')).toBeNull();
    warn.mockRestore();
  });
});

describe('NucleonSlider legacy fallbacks', () => {
  it('renders an inverted slider as the legacy one, with the content in the outer design', () => {
    const { container } = renderNucleon(
      <Slider
        range
        inverted
        value={[20, 80]}
        label={<DesignProbe />}
        marks={{ 0: { label: 'start' } }}
      />,
    );

    expect(screen.getByTestId('ds-slider-bar')).toHaveAttribute(
      'data-inverted',
      'true',
    );
    expect(container.querySelector('[data-slot]')).toBeNull();
    expect(screen.getByTestId('probe')).toHaveTextContent('nucleon');
  });

  it('renders a reversed slider as the legacy one', () => {
    const { container } = renderNucleon(
      <Slider value={40} reverse tipFormatter={() => <DesignProbe />} />,
    );

    expect(screen.getByTestId('ds-slider-handle')).toBeInTheDocument();
    expect(container.querySelector('[data-slot]')).toBeNull();
    expect(screen.getAllByTestId('probe')[0]).toHaveTextContent('nucleon');
  });

  describe('allocation', () => {
    const variants: AllocationVariant[] = [
      { name: 'Variant A', percentage: 50, tabId: 1, tabLetter: 'A' },
      { name: <DesignProbe />, percentage: 50, tabId: 2, tabLetter: 'B' },
    ];

    it('renders the legacy allocation slider with the variants in the outer design', () => {
      const { container } = renderNucleon(
        <Slider type="allocation" allocationConfig={{ variants }} />,
      );

      expect(screen.getByTestId('ds-allocation-marks')).toBeInTheDocument();
      expect(container.querySelector('[data-slot]')).toBeNull();
    });

    it("hands the caller's own names back on change", () => {
      const onAllocationChange = vi.fn();
      renderNucleon(
        <Slider
          type="allocation"
          allocationConfig={{ variants, onAllocationChange }}
        />,
      );

      // The legacy ranger reads keyCode only.
      fireEvent.keyDown(screen.getByTestId('ds-slider-handle'), {
        keyCode: 39,
      });

      const [changed] = onAllocationChange.mock.calls[0];
      expect(changed.map((v: AllocationVariant) => v.name)).toEqual([
        'Variant A',
        variants[1].name,
      ]);
      expect(changed.map((v: AllocationVariant) => v.percentage)).toEqual([
        51, 49,
      ]);
    });
  });
});

describe('NucleonSlider map', () => {
  it('maps hues to tones and leaves the rest unmatched', () => {
    expect(toneForColor('green-600')).toBe('success');
    expect(toneForColor('fern-500')).toBe('success');
    expect(toneForColor('red-600')).toBe('destructive');
    expect(toneForColor('var(--ds-color-custom-yellow-600)')).toBe('warning');
    expect(toneForColor('cyan-500')).toBe('info');
    expect(toneForColor('violet-600')).toBe('ai');
    expect(toneForColor('blue-600')).toBe('primary');
    expect(toneForColor('#ff0000')).toBeUndefined();
    expect(toTones({ 1: 'green-600', 0: '#123' }, 2)).toEqual({
      tones: ['primary', 'success'],
      unmatched: ['#123'],
    });
    expect(toTones(undefined, 1)).toEqual({ unmatched: [] });
  });

  it('places marks on their fraction, clamping keys outside the range', () => {
    expect(
      placeMarks({ 0: 'a', 50: 'b', 200: 'c', '-5': 'd' }, 0, 100).map(
        (mark) => mark.at,
      ),
    ).toEqual([0, 0.5, 1, 0]);
  });

  it('seeds the legacy start values', () => {
    expect(seedValue({}, 0, 100)).toBe(50);
    expect(seedValue({ value: 3 }, 0, 100)).toBe(3);
    expect(seedValue({ range: true }, 5, 9)).toEqual([5, 9]);
    expect(seedValue({ range: true, value: [1, 2] }, 0, 9)).toEqual([1, 2]);
  });

  it('keeps only inverted (one or two thumbs) and reverse sliders legacy', () => {
    const cases: [Parameters<typeof needsLegacySlider>[0], boolean][] = [
      [{ value: 3 }, false],
      [{ value: 3, inverted: false }, false],
      [{ value: 3, inverted: true }, true],
      [{ range: true, value: [1, 2], inverted: true }, true],
      [{ range: true, value: [1, 2, 3], inverted: true }, false],
      [{ value: 3, reverse: true }, true],
    ];
    for (const [props, legacy] of cases) {
      expect(needsLegacySlider(props)).toBe(legacy);
    }
  });

  it('sizes thick sliders md', () => {
    expect(sliderSize(true)).toBe('md');
    expect(sliderSize(false)).toBe('sm');
  });

  it('records every legacy prop', () => {
    const was = MAPPING.map((row) => row.was).join(' ');
    for (const prop of [
      'allocation',
      'inverted',
      'reverse',
      'onChange',
      'label',
      'description',
      'thick',
      'tipFormatter',
      'marks',
      'tracksColorMap',
      'disabled',
      'step',
      'dots',
      'autoFocus',
    ]) {
      expect(was).toContain(prop);
    }
  });
});
