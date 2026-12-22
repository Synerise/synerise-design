import { designCompatWarning } from '@synerise/ds-core';

import { MenuHeader } from '../components/Header/Header.styles';
import {
  ArrowRight,
  Content,
  Inner,
  PrefixWrapper,
  SuffixWrapper,
  Wrapper,
} from '../components/Text/Text.styles';

const OWNER = 'ds-list-item';

// A styled component stringifies to its static class selector, `.<componentId>`.
const staticClass = (component: object) => String(component).slice(1);

/** The static classes of the legacy styled parts, which app styles import and select by. */
export const STATIC_CLASSES = {
  wrapper: staticClass(Wrapper),
  inner: staticClass(Inner),
  prefix: staticClass(PrefixWrapper),
  content: staticClass(Content),
  arrow: staticClass(ArrowRight),
  suffix: staticClass(SuffixWrapper),
  header: staticClass(MenuHeader),
} as const;

/** Danger passes this to Text; the Nucleon row reads it as its label's tone. */
export const DESTRUCTIVE_TONE = { 'data-ds-tone': 'destructive' } as const;

/** Nesting stays visible: each level moves the row in by Nucleon's 24 px step. */
export const toIndentPadding = (indentLevel?: number) =>
  indentLevel && indentLevel > 0
    ? `calc(var(--nucleon-space-2) + ${indentLevel} * var(--nucleon-space-5))`
    : undefined;

export const warnDroppedProps = ({
  ordered,
  featured,
}: {
  ordered?: boolean;
  featured?: boolean;
}) => {
  if (ordered) {
    designCompatWarning(
      OWNER,
      'ordered',
      'A Nucleon row has no number before its label.',
    );
  }
  if (featured) {
    designCompatWarning(
      OWNER,
      'featured',
      'A Nucleon row has no brand-coloured variant.',
    );
  }
};

/** Every legacy prop of a row and where it lands under `design="nucleon"`. */
export const MAPPING = {
  'type="default"':
    'Item with ItemLeading / ItemContent (ItemLabel, ItemDescription) / ItemTrailing',
  'type="danger"': 'the same row, ItemLabel tone="destructive"',
  'type="select"': 'the same row, suffixVisibilityTrigger defaults to "hover"',
  'type="header"':
    'GroupLabel inset="menu"; tooltip → an info glyph with ds-tooltip in its trailing',
  'type="divider"':
    'Separator with Nucleon menu spacing; level / higher are dropped',
  selected: 'isActive',
  checked: 'a check glyph in ItemTrailing, class ds-list-item-selected',
  noHover: 'isStatic',
  disabled: 'isDisabled, tabIndex -1',
  size: 'one Nucleon height; description renders for large / auto, as before',
  description: 'ItemDescription',
  prefixel: 'ItemLeading (data-testid list-item-prefix)',
  suffixel: 'ItemTrailing (data-testid list-item-suffix)',
  'prefixVisibilityTrigger / suffixVisibilityTrigger':
    '"hover": the addon stays mounted, hidden until hover or focus',
  parent: 'a right chevron in ItemTrailing',
  subMenu:
    'nested rows; the selectableParent toggle is a Nucleon ghost icon button',
  indentLevel: 'padding-inline-start, one --nucleon-space-5 per level',
  highlight: 'the match spans stay; Nucleon has no match look',
  ordered: 'dropped with a warning',
  featured: 'dropped with a warning',
  'copyable / renderHoverTooltip / onClick / itemKey': 'unchanged (Text)',
} as const;
