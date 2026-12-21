import React from 'react';

import { useDesign } from '@synerise/ds-core';

import type { AvatarProps } from './Avatar.types';
import LegacyAvatar from './LegacyAvatar';
import { NucleonAvatar } from './NucleonAvatar/NucleonAvatar';

export { DEFAULT_SIZE, ICON_SIZES } from './LegacyAvatar';

const Avatar = (props: AvatarProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonAvatar {...props} />
  ) : (
    <LegacyAvatar {...props} />
  );

export default Avatar;
