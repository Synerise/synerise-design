import React, { forwardRef } from 'react';

import Checkbox, { type CheckboxTristateProps } from '@synerise/ds-checkbox';

/**
 * @deprecated - use <Checkbox tristate /> from @synerise/ds-checkbox instead
 *
 * Follows ds-checkbox's design switch; the ref reaches the Nucleon root label only.
 */
const CheckboxTristate = forwardRef<
  HTMLLabelElement,
  Omit<CheckboxTristateProps, 'tristate'>
>((props, ref) => <Checkbox tristate {...props} ref={ref} />);

CheckboxTristate.displayName = 'CheckboxTristate';

export default CheckboxTristate;
