import '@synerise/nucleon/Separator/styles';

import React from 'react';

import { Separator } from '@synerise/nucleon/Separator';

// The vertical space Nucleon's own menu separator takes.
const MENU_SEPARATOR_STYLE = { margin: 'var(--nucleon-space-2) 0' };

/** A divider row under `design="nucleon"`: Nucleon's Separator. `level` and `higher` are dropped. */
export const NucleonDivider = () => <Separator style={MENU_SEPARATOR_STYLE} />;
