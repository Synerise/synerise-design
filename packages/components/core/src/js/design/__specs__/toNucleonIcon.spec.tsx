import { render } from '@testing-library/react';
import React, { type ReactElement, type SVGProps } from 'react';

import { isLegacyIcon, toNucleonGlyph, toNucleonIcon } from '../toNucleonIcon';

// Stand-ins: ds-core cannot depend on ds-icon, which depends on it.
const ArrowGlyph = (props: SVGProps<SVGSVGElement>) => (
  <svg data-testid="arrow-glyph" {...props} />
);
const LegacyIcon = ({
  component,
}: {
  component: ReactElement;
  color?: string;
  size?: number;
}) => <span className="ds-icon">{component}</span>;

const renderIcon = (node: React.ReactNode, owner = 'ds-test') =>
  render(<>{toNucleonIcon(node, owner)}</>);

describe('toNucleonIcon', () => {
  let warn: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => {
    warn.mockRestore();
  });

  it('turns a legacy Icon into a Nucleon icon', () => {
    const { container, getByTestId } = renderIcon(
      <LegacyIcon component={<ArrowGlyph />} />,
    );

    expect(getByTestId('arrow-glyph').parentElement).toHaveAttribute(
      'data-slot',
      'icon',
    );
    expect(container.querySelector('.ds-icon')).not.toBeInTheDocument();
  });

  it('turns a bare glyph element into a Nucleon icon', () => {
    const { getByTestId } = renderIcon(<ArrowGlyph />);

    expect(getByTestId('arrow-glyph').parentElement).toHaveAttribute(
      'data-slot',
      'icon',
    );
    expect(warn).not.toHaveBeenCalled();
  });

  it('turns a glyph with props of its own into a Nucleon icon', () => {
    const { getByTestId } = renderIcon(<ArrowGlyph className="mine" />);

    expect(getByTestId('arrow-glyph').parentElement).toHaveAttribute(
      'data-slot',
      'icon',
    );
  });

  it('shows a component with children as it is', () => {
    const Badge = ({ children }: { children: React.ReactNode }) => (
      <b>{children}</b>
    );
    const { getByText } = renderIcon(<Badge>3</Badge>, 'ds-badge-icon');

    expect(getByText('3').parentElement?.style.width).toBe(
      'var(--nc-icon-size)',
    );
  });

  it('warns when the legacy Icon carries a colour or size', () => {
    renderIcon(
      <LegacyIcon component={<ArrowGlyph />} color="red" size={12} />,
      'ds-colour',
    );

    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('[nucleon-compat] ds-colour icon color / size'),
    );
  });

  it('shows a node that is not a glyph as it is, in an icon-sized box', () => {
    const { getByAltText } = renderIcon(<img alt="logo" src="" />, 'ds-img');
    const box = getByAltText('logo').parentElement;

    expect(box).toHaveAttribute('data-slot', 'icon');
    expect(box?.style.width).toBe('var(--nc-icon-size)');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('[nucleon-compat] ds-img icon'),
    );
  });

  it('passes nothing through as nothing', () => {
    expect(toNucleonIcon(undefined, 'ds-x')).toBeUndefined();
    expect(toNucleonIcon(null, 'ds-x')).toBeNull();
    expect(toNucleonIcon(false, 'ds-x')).toBe(false);
  });
});

describe('isLegacyIcon', () => {
  it('recognises only an element whose component prop is an element', () => {
    expect(isLegacyIcon(<LegacyIcon component={<ArrowGlyph />} />)).toBe(true);
    expect(isLegacyIcon(<ArrowGlyph />)).toBe(false);
    expect(isLegacyIcon('Add')).toBe(false);
  });
});

describe('toNucleonGlyph', () => {
  it('finds the glyph in a legacy Icon or a bare glyph', () => {
    expect(toNucleonGlyph(<LegacyIcon component={<ArrowGlyph />} />)).toBe(
      ArrowGlyph,
    );
    expect(toNucleonGlyph(<ArrowGlyph />)).toBe(ArrowGlyph);
  });

  it('gives nothing for a node that is not a glyph', () => {
    expect(toNucleonGlyph(<img alt="" />)).toBeUndefined();
    expect(toNucleonGlyph(undefined)).toBeUndefined();
  });
});
