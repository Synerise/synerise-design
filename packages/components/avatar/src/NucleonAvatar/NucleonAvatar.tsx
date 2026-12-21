import '@synerise/nucleon/Avatar/styles';

import React, { useEffect } from 'react';

import { designCompatWarning, toNucleonIcon } from '@synerise/ds-core';
import Tooltip from '@synerise/ds-tooltip';

import type { AvatarProps } from '../Avatar.types';
import { getTooltipProps } from '../utils';
import {
  avatarContent,
  avatarTone,
  definedProps,
  rootClassName,
  toNucleonSize,
} from './NucleonAvatar.map';
import * as S from './NucleonAvatar.styles';

const OWNER = 'Avatar';

/** The Nucleon Avatar behind ds-avatar's API: see MAPPING in NucleonAvatar.map.ts. */
export const NucleonAvatar = ({
  children,
  disabled = false,
  hasStatus = false,
  hasTile = false,
  iconComponent,
  iconScale: _iconScale,
  tooltip = false,
  size,
  shape,
  src,
  className,
  onClick,
  backgroundColor: _backgroundColor,
  backgroundColorHue: _backgroundColorHue,
  ...rest
}: AvatarProps) => {
  const nucleonSize = toNucleonSize(size);
  const isSizeDropped = nucleonSize.isDropped;

  useEffect(() => {
    if (isSizeDropped) {
      designCompatWarning(
        OWNER,
        'size',
        'extraLarge (120 px) has no Nucleon size; it renders lg (84 px).',
      );
    }
  }, [isSizeDropped]);

  const imageSrc = src !== '' ? src : undefined;
  const content = avatarContent({ src: imageSrc, iconComponent, children });
  const { type, ...tooltipProps } = getTooltipProps(tooltip);

  return (
    <Tooltip type={type} {...tooltipProps}>
      <S.Root
        className={rootClassName(shape, className)}
        size={nucleonSize.size}
        tone={avatarTone(content, hasTile)}
        isInteractive={Boolean(onClick)}
        $hasStatus={hasStatus}
        {...definedProps({ shape, src: imageSrc, onClick, ...rest })}
        {...(disabled && { 'data-disabled': '' })}
      >
        <S.Content
          className="ant-avatar-string ds-avatar-string"
          $isText={content === 'text'}
        >
          {iconComponent ? toNucleonIcon(iconComponent, OWNER) : children}
        </S.Content>
      </S.Root>
    </Tooltip>
  );
};
