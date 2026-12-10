import styled, { css } from 'styled-components';

import type { LiteralStringUnion } from '@synerise/ds-utils';

// Every element BaseButton renders: Button carries `ds-button`, Creator and Expander carry
// their own root class instead.
const BUTTON_CLASSES = ['.ds-button', '.ds-button-creator', '.ds-expander'];

// One selector per class instead of an `:is()` subject, which the `rulesFor` spec helper cannot read.
const eachButton = (selector: (button: string) => string) =>
  BUTTON_CLASSES.map(selector).join(',\n');

// A relative selector list (`> .a, > .b`) for `:has()`: jsdom's nwsapi throws on an `:is()` inside
// `:has()`, on every element it matches, which breaks any spec that renders a ButtonGroup.
const relativeToEachButton = (combinator: string) =>
  BUTTON_CLASSES.map((button) => `${combinator} ${button}`).join(', ');

// A "button unit" inside .ds-button-group-inner is either a bare button or a span that wraps a
// button — Dropdown/Tooltip triggers insert such a span. The empty display:contents anchor
// span (Tooltip / Dropdown asChild) has no inner button, so it is intentionally excluded.
const BUTTON_UNIT = `:is(${BUTTON_CLASSES.join(', ')}, span:has(${relativeToEachButton('>')}))`;

// "another button unit follows this one". Deliberately NOT `:has(~ ${BUTTON_UNIT})`: `:has()` may
// not contain `:has()`, and because `:is()` is forgiving the browser drops the `span:has(> …)`
// branch silently rather than erroring — leaving a test that only sees bare sibling buttons. A
// wrapped button then goes unnoticed, so the button before it believes it is last and takes the
// full radius on all four corners. Spelled as a relative selector list, which needs no nesting.
const FOLLOWED_BY_UNIT = `:has(${relativeToEachButton('~')}, ${relativeToEachButton('~ span >')})`;

const getButtonsPosition = (position: string) => {
  const mapButtonsPosition = {
    left: 'flex-start',
    right: 'flex-end',
    center: 'center',
  };
  switch (position) {
    case 'left':
    case 'right':
    case 'center':
      return mapButtonsPosition[position];
    default:
      return '';
  }
};

export const Container = styled.div<{
  options?: boolean;
  fullWidth?: boolean;
  buttonsPosition: LiteralStringUnion<'left' | 'center' | 'right'>;
  disabled?: boolean;
  splitMode?: boolean;
  compact?: boolean;
  error?: boolean;
}>`
  ${(props) => (props.fullWidth ? 'width: 100%;' : '')};
  .ds-button-group-inner {
    width: 100%;
    display: flex;
    gap: ${(props) => (props.compact ? '0px' : '8px')};
    flex-direction: row;
    align-items: stretch;
    justify-content: ${(props) => getButtonsPosition(props.buttonsPosition)};
    ${(props) =>
      !!props.splitMode &&
      !props.error &&
      css`
        /* The divider is the same per-type separator Button mode="split" draws, read from the
           button's own --ds-button-split-separator (custom-color follows its colour prop). */
        *:not(:first-child).ds-button.single-icon,
        .ds-button.single-icon.ds-button-custom-color,
        .ds-button.single-icon.ds-button-tertiary-white {
          border-left: 1px solid var(--ds-button-split-separator);
        }
        /* Secondary already draws its outline with an inset box-shadow, so the seam is there. */
        .ds-button.single-icon.ds-button-secondary {
          border-left: 0px;
          padding-left: 1px;
        }
        .ds-button.label.ds-button-tertiary[disabled] {
          color: var(--ds-buttons-variant-tertiary-text-disabled) !important;
        }
        &:hover:not(:disabled) {
          *:not(:first-child).ds-button.single-icon {
            &.ds-button-tertiary,
            &.ds-button-tertiary-white,
            &.ds-button-primary,
            &.ds-button-custom-color {
              border-left: transparent !important;
            }
          }
        }
        .ds-button:focus {
          &.ds-button-primary,
          &.ds-button-tertiary,
          &.ds-button-tertiary-white,
          &.ds-button-custom-color {
            border-color: transparent !important;
            &:active {
              border-color: transparent !important;
            }
          }
        }
      `};
    ${(props) =>
      !!props.splitMode &&
      !!props.error &&
      css`
        *:not(:first-child).ds-button.single-icon,
        .ds-button.single-icon.ds-button-custom-color,
        .ds-button.single-icon.ds-button-tertiary-white,
        .ds-button.single-icon.ds-button-ghost,
        .ds-button.single-icon.ds-button-ghost-white {
          border-left: 1px solid var(--ds-buttons-error-border);
        }
        .ds-button:focus {
          &.ds-button-primary,
          &.ds-button-tertiary,
          &.ds-button-tertiary-white,
          &.ds-button-custom-color,
          &.ds-button-ghost-primary,
          &.ds-button-ghost-white,
          &.ds-button-ghost {
            border-left: 0px;
            &:active {
              border-left: 0px;
            }
          }
        }
        *:not(:first-child).ds-button.single-icon.ds-button-ghost-primary,
        .ds-button.single-icon.ds-button-ghost,
        .ds-button.single-icon.ds-button-ghost-white,
        .ds-button.single-icon.ds-button-secondary,
        .ds-button.single-icon.ds-button-tertiary,
        .ds-button.single-icon.ds-button-tertiary-white,
        .ds-button.single-icon.ds-button-primary,
        .ds-button.single-icon.ds-button-custom-color {
          border-left: 0px;
          padding-left: 1px;
        }
        .ds-button:hover:not(:focus) {
          &.ds-button-tertiary,
          &.ds-button-ghost,
          &.ds-button-tertiary-white,
          &.ds-button-ghost-white {
            box-shadow: inset 0 0 0 1px var(--ds-buttons-error-border);
          }
        }
      `};

    ${eachButton((button) => `& > ${button}`)} {
      width: auto;
      flex: ${(props) => (props.fullWidth ? '1' : 'none')};
      border-radius: ${(props) => (props.compact ? '0px' : '3px')};

      &.ds-button-primary {
        &:focus {
          z-index: 99999;
        }
      }
    }
    ${(props) =>
      props.compact &&
      css`
        /* every button after the first shares its left border with the previous one */
        ${eachButton(
          (button) =>
            `& > ${BUTTON_UNIT} ~ ${button}, & > ${BUTTON_UNIT} ~ span > ${button}`,
        )} {
          margin-left: -1px;
        }
        /* squared inner corners, whether the button is wrapped in a trigger span or not */
        ${eachButton((button) => `& > ${button}, & > span > ${button}`)} {
          border-radius: 0;
        }
        /* round the outer corners of the first / last / only button unit */
        ${eachButton(
          (button) =>
            `& > ${button}:not(${BUTTON_UNIT} ~ *), & > span:has(> ${button}):not(${BUTTON_UNIT} ~ *) > ${button}`,
        )} {
          border-radius: 3px 0 0 3px;
        }
        ${eachButton(
          (button) =>
            `& > ${button}:not(${FOLLOWED_BY_UNIT}), & > span:has(> ${button}):not(${FOLLOWED_BY_UNIT}) > ${button}`,
        )} {
          border-radius: 0 3px 3px 0;
        }
        ${eachButton(
          (button) =>
            `& > ${button}:not(${BUTTON_UNIT} ~ *):not(${FOLLOWED_BY_UNIT}), & > span:has(> ${button}):not(${BUTTON_UNIT} ~ *):not(${FOLLOWED_BY_UNIT}) > ${button}`,
        )} {
          border-radius: 3px;
        }
      `}
  }
`;

export const Title = styled.h4`
  margin: 0 0 8px;
`;

export const Description = styled.p`
  margin: 8px 0 0;
  color: var(--ds-color-text-base-muted);
`;
