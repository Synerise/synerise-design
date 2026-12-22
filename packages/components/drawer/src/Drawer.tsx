import React, {
  type ComponentType,
  forwardRef,
  type HTMLAttributes,
  type RefAttributes,
} from 'react';

import { useDesign } from '@synerise/ds-core';

import {
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerHeaderBack,
  DrawerHeaderBar,
  DrawerHeaderWithoutPadding,
} from './Drawer.styles';
import type { DrawerProps } from './Drawer.types';
import LegacyDrawer from './LegacyDrawer';
import { NucleonDrawer } from './NucleonDrawer/NucleonDrawer';
import {
  NucleonDrawerBody,
  NucleonDrawerContent,
  NucleonDrawerHeader,
  NucleonDrawerHeaderBack,
  NucleonDrawerHeaderBar,
  NucleonDrawerHeaderWithoutPadding,
} from './NucleonDrawer/NucleonDrawerParts';

type PartProps = HTMLAttributes<HTMLDivElement>;

/** A sub-component that renders its legacy look, or its Nucleon part under `design="nucleon"`. */
const designPart = (
  name: string,
  Legacy: ComponentType<PartProps & RefAttributes<HTMLDivElement>>,
  Nucleon: ComponentType<PartProps & RefAttributes<HTMLDivElement>>,
) => {
  const Part = forwardRef<HTMLDivElement, PartProps>((props, ref) =>
    useDesign() === 'nucleon' ? (
      <Nucleon {...props} ref={ref} />
    ) : (
      <Legacy {...props} ref={ref} />
    ),
  );
  Part.displayName = `Drawer.${name}`;
  return Part;
};

/**
 * Renders the legacy Drawer, or its Nucleon adapter under `DSProvider design="nucleon"`. Only the
 * adapter takes the ref.
 */
const DrawerRoot = forwardRef<HTMLDivElement, DrawerProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonDrawer {...props} ref={ref} />
  ) : (
    <LegacyDrawer {...props} />
  ),
);
DrawerRoot.displayName = 'Drawer';

const Drawer = Object.assign(DrawerRoot, {
  DrawerBody: designPart('DrawerBody', DrawerBody, NucleonDrawerBody),
  DrawerHeader: designPart('DrawerHeader', DrawerHeader, NucleonDrawerHeader),
  DrawerHeaderBar: designPart(
    'DrawerHeaderBar',
    DrawerHeaderBar,
    NucleonDrawerHeaderBar,
  ),
  DrawerHeaderWithoutPadding: designPart(
    'DrawerHeaderWithoutPadding',
    DrawerHeaderWithoutPadding,
    NucleonDrawerHeaderWithoutPadding,
  ),
  DrawerContent: designPart(
    'DrawerContent',
    DrawerContent,
    NucleonDrawerContent,
  ),
  DrawerHeaderBack: designPart(
    'DrawerHeaderBack',
    DrawerHeaderBack,
    NucleonDrawerHeaderBack,
  ),
});

export default Drawer;
