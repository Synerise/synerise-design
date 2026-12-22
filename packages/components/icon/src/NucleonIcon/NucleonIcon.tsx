import '@synerise/nucleon/Icon/styles';

import React, {
  type CSSProperties,
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  type ReactNode,
  type SVGProps,
  useContext,
} from 'react';

import { Icon } from '@synerise/nucleon/Icon';

import type { IconProps } from '../Icon.types';
import { useIconComponent } from '../useIconComponent';
import { toIconSize } from './NucleonIcon.map';
import * as S from './NucleonIcon.styles';

const GlyphNode = createContext<ReactNode>(null);

/**
 * The one glyph Nucleon's Icon is given: it renders the caller's node, so a glyph element keeps its
 * own props and any other node (an image, an app's own SVG) still shows. Being one component, it
 * never remounts the SVG when the node changes.
 */
const ElementGlyph = (svgProps: SVGProps<SVGSVGElement>) => {
  const node = useContext(GlyphNode);
  if (!isValidElement<Record<string, unknown>>(node)) {
    return <>{node}</>;
  }
  if (typeof node.type === 'string' && node.type !== 'svg') {
    return node;
  }
  const missing = Object.fromEntries(
    Object.entries(svgProps).filter(([key]) => !(key in node.props)),
  );
  return cloneElement(node, missing);
};

/**
 * The Nucleon adapter: Nucleon's Icon inside the legacy root `div`, which keeps the DOM contract
 * (`ds-icon`, the IconContainer hook, className / style / data-testid / ref / handlers). See
 * MAPPING in NucleonIcon.map.ts.
 */
export const NucleonIcon = forwardRef<HTMLDivElement, IconProps>(
  (
    {
      name,
      iconName,
      component,
      className,
      color,
      size,
      stroke,
      style,
      ...rest
    },
    ref,
  ) => {
    const IconComponent = useIconComponent(iconName);
    const node = IconComponent ? <IconComponent /> : component;
    const iconSize = toIconSize(size);
    const rootStyle = {
      ...style,
      ...(iconSize && { '--nc-icon-size': iconSize }),
      ...(color && { color }),
    } as CSSProperties;

    return (
      <S.Root
        ref={ref}
        className={['ds-icon', S.LEGACY_HOOK, className]
          .filter(Boolean)
          .join(' ')}
        title={name}
        style={rootStyle}
        $isClickable={Boolean(rest.onClick)}
        $isStroked={Boolean(stroke && color)}
        {...rest}
      >
        <GlyphNode.Provider value={node}>
          <Icon glyph={ElementGlyph} {...(name && { label: name })} />
        </GlyphNode.Provider>
      </S.Root>
    );
  },
);

NucleonIcon.displayName = 'NucleonIcon';
