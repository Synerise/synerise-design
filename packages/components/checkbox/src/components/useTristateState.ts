import { useEffect, useState } from 'react';

import type {
  CheckboxChangeEvent,
  CheckboxTristateChangeEvent,
  CheckboxTristateProps,
} from '../Checkbox.types';
import { checkedValue, nextCheckedValues } from '../utils';

/**
 * The tristate cycle (unchecked → checked → indeterminate → unchecked), shared by the legacy
 * checkbox and its Nucleon adapter: the current `checked` / `indeterminate`, and the change handler
 * that turns a plain change event into the tristate one.
 */
export const useTristateState = (props: CheckboxTristateProps) => {
  const { checked, defaultChecked, onChange } = props;
  const initialChecked = 'checked' in props ? checked : defaultChecked;
  const isControlled = 'checked' in props;
  const [currentChecked, setChecked] = useState(initialChecked);
  const [indeterminate, setIndeterminate] = useState(
    initialChecked === undefined,
  );

  useEffect(() => {
    if (
      isControlled &&
      (checked !== currentChecked ||
        (checked === false && currentChecked === false))
    ) {
      if (checked === undefined) {
        setIndeterminate(true);
        setChecked(false);
      } else {
        setChecked(checked);
        setIndeterminate(false);
      }
    }
  }, [isControlled, checked, currentChecked]);

  const handleChange = (event: CheckboxChangeEvent) => {
    const [newChecked, newIndeterminate] = nextCheckedValues(
      currentChecked,
      indeterminate,
    );
    const tristateEvent = { ...event } as CheckboxTristateChangeEvent;

    tristateEvent.target.checked = checkedValue(newChecked, newIndeterminate);

    if (!isControlled) {
      setChecked(newChecked);
      setIndeterminate(newIndeterminate);
    }

    typeof onChange === 'function' && onChange(tristateEvent);
  };

  return { checked: currentChecked, indeterminate, handleChange };
};
