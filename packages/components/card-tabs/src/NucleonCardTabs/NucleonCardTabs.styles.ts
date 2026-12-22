import { CardTabContainer, CardTabName } from '../CardTab/CardTab.styles';
import { CardTabsContainer } from '../CardTabs.styles';

// The legacy styled-components classes (no CSS), so `${CardTabContainer}` selectors in apps and E2E
// locators on them keep matching the Nucleon parts.
const hook = (component: unknown) => String(component).slice(1);

export const CONTAINER_HOOK = hook(CardTabsContainer);
export const CARD_HOOK = hook(CardTabContainer);
export const NAME_HOOK = hook(CardTabName);
