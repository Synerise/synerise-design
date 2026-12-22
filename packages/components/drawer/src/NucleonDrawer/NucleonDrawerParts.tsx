import '@synerise/nucleon/Separator/styles';
import '@synerise/nucleon/Surface/styles';

import React, { forwardRef, type HTMLAttributes } from 'react';

import { Separator } from '@synerise/nucleon/Separator';
import { SurfaceSection } from '@synerise/nucleon/Surface';

import * as S from './NucleonDrawer.styles';

type PartProps = HTMLAttributes<HTMLDivElement>;

const withClass = (base: string, className?: string) =>
  className ? `${base} ${className}` : base;

/** Drawer.DrawerHeader under nucleon: the header strip, and the line under it. */
export const NucleonDrawerHeader = forwardRef<HTMLDivElement, PartProps>(
  ({ className, ...rest }, ref) => (
    <>
      <SurfaceSection
        ref={ref}
        size="md"
        className={withClass('ds-drawer-header', className)}
        {...rest}
      />
      <Separator tone="strong" />
    </>
  ),
);
NucleonDrawerHeader.displayName = 'NucleonDrawerHeader';

/** Drawer.DrawerHeaderWithoutPadding under nucleon: a wrapper around the header and what follows it. */
export const NucleonDrawerHeaderWithoutPadding = forwardRef<
  HTMLDivElement,
  PartProps
>(({ className, ...rest }, ref) => (
  <div
    ref={ref}
    className={withClass('ds-drawer-header-without-padding', className)}
    {...rest}
  />
));
NucleonDrawerHeaderWithoutPadding.displayName =
  'NucleonDrawerHeaderWithoutPadding';

/** Drawer.DrawerHeaderBar under nucleon: the title and its buttons on one line. */
export const NucleonDrawerHeaderBar = forwardRef<HTMLDivElement, PartProps>(
  ({ className, ...rest }, ref) => (
    <S.HeaderBar
      ref={ref}
      className={withClass('ds-drawer-header-bar', className)}
      {...rest}
    />
  ),
);
NucleonDrawerHeaderBar.displayName = 'NucleonDrawerHeaderBar';

/** Drawer.DrawerHeaderBack under nucleon: a back button before the title. */
export const NucleonDrawerHeaderBack = forwardRef<HTMLDivElement, PartProps>(
  ({ className, ...rest }, ref) => (
    <S.HeaderBack
      ref={ref}
      className={withClass('ds-drawer-header-back', className)}
      {...rest}
    />
  ),
);
NucleonDrawerHeaderBack.displayName = 'NucleonDrawerHeaderBack';

/** Drawer.DrawerBody under nucleon: the region under the header that scrolls. */
export const NucleonDrawerBody = forwardRef<HTMLDivElement, PartProps>(
  ({ className, ...rest }, ref) => (
    <S.ScrollBody
      ref={ref}
      className={withClass('ds-drawer-scroll-body', className)}
      {...rest}
    />
  ),
);
NucleonDrawerBody.displayName = 'NucleonDrawerBody';

/** Drawer.DrawerContent under nucleon: the content at Nucleon's body padding. */
export const NucleonDrawerContent = forwardRef<HTMLDivElement, PartProps>(
  ({ className, ...rest }, ref) => (
    <SurfaceSection
      ref={ref}
      size="md"
      className={withClass('ds-drawer-content', className)}
      {...rest}
    />
  ),
);
NucleonDrawerContent.displayName = 'NucleonDrawerContent';
