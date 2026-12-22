import {
  InputField,
  InputNumberContainer,
  InputNumberRoot,
} from '../InputNumber.styles';

// The legacy styled-components classes (no CSS), so `${InputNumberRoot}` / `${InputNumberContainer}`
// selectors in apps and E2E locators on them keep matching the Nucleon parts.
const hook = (component: unknown) => String(component).slice(1);

export const CONTAINER_HOOK = hook(InputNumberContainer);
export const BOX_HOOK = hook(InputNumberRoot);
export const INPUT_HOOK = hook(InputField);
