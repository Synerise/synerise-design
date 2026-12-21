import '@synerise/nucleon/Icon/styles';

import React, {
  type ComponentType,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react';

import { Icon, type IconGlyph } from '@synerise/nucleon/Icon';

import { designCompatWarning } from './designCompatWarning';

type LegacyIconProps = {
  component: ReactElement;
  color?: unknown;
  size?: unknown;
};

/** The legacy ds-icon element: `<Icon component={<AddM />} />`. */
export const isLegacyIcon = (
  node: ReactNode,
): node is ReactElement<LegacyIconProps> =>
  isValidElement<{ component?: unknown }>(node) &&
  isValidElement(node.props.component);

// A ds-icon glyph used bare, as `<AddM />`: a component element with no children. Its own props
// (a test id, a class) stay behind: Nucleon's Icon renders the glyph component itself.
const isBareGlyph = (
  node: ReactNode,
): node is ReactElement<object, ComponentType> =>
  isValidElement<{ children?: unknown }>(node) &&
  typeof node.type !== 'string' &&
  node.props.children === undefined;

/**
 * The glyph component inside a legacy icon node, for Nucleon props that take a glyph rather than a
 * node (Message's `icon`): `<Icon component={<Glyph />} />` and `<Glyph />` both give `Glyph`.
 * Anything else gives `undefined`; the adapter decides how to still show it.
 */
export const toNucleonGlyph = (node: ReactNode): IconGlyph | undefined => {
  if (isLegacyIcon(node)) {
    return toNucleonGlyph(node.props.component);
  }
  return isBareGlyph(node) ? (node.type as IconGlyph) : undefined;
};

const fallbackBoxStyle = {
  display: 'inline-flex',
  flexShrink: 0,
  alignItems: 'center',
  justifyContent: 'center',
  width: 'var(--nc-icon-size)',
  height: 'var(--nc-icon-size)',
};

/**
 * Turns whatever a legacy package accepted as an icon into a Nucleon `Icon`: the legacy
 * `<Icon component={<Glyph />} />` and a bare `<Glyph />` both become `<Icon glyph={Glyph} />`.
 * Anything else (an `<img>`, a styled node) still shows, as it is, in a box of the icon's size.
 * `owner` names the adapter in the `[nucleon-compat]` warnings.
 */
export const toNucleonIcon = (node: ReactNode, owner: string): ReactNode => {
  if (node === null || node === undefined || typeof node === 'boolean') {
    return node;
  }
  if (isLegacyIcon(node)) {
    const { component, color, size } = node.props;
    if (color !== undefined || size !== undefined) {
      designCompatWarning(
        owner,
        'icon color / size',
        'A Nucleon icon takes the colour of its text and the size of its slot.',
      );
    }
    const inner =
      node.key === null ? component : { ...component, key: node.key };
    return toNucleonIcon(inner, owner);
  }
  if (isBareGlyph(node)) {
    return <Icon key={node.key} glyph={node.type as IconGlyph} />;
  }
  designCompatWarning(
    owner,
    'icon',
    'Only an SVG glyph becomes a Nucleon icon; this node is shown as it is.',
  );
  return (
    <span
      key={isValidElement(node) ? node.key : undefined}
      data-slot="icon"
      style={fallbackBoxStyle}
    >
      {node}
    </span>
  );
};
