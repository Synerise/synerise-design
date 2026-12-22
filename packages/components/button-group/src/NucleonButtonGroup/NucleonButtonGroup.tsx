import '@synerise/nucleon/Actions/styles';
import '@synerise/nucleon/Description/styles';
import '@synerise/nucleon/Text/styles';
import '@synerise/nucleon/Toggle/styles';

import React, {
  Children,
  cloneElement,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useEffect,
} from 'react';

import { ButtonToggle, type ButtonToggleProps } from '@synerise/ds-button';
import { designCompatWarning } from '@synerise/ds-core';
import { Description } from '@synerise/nucleon/Description';
import { Text } from '@synerise/nucleon/Text';

import type { ButtonGroupProps } from '../ButtonGroup.types';
import {
  droppedGroupProps,
  groupClassName,
  toActionsAlign,
  toToggleGroupVariant,
} from './NucleonButtonGroup.map';
import * as S from './NucleonButtonGroup.styles';

const flattenFragments = (children: ReactNode): ReactNode[] =>
  Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flattenFragments(child.props.children)
      : [child],
  );

const isToggle = (node: ReactNode): node is ReactElement<ButtonToggleProps> =>
  isValidElement(node) && node.type === ButtonToggle;

// Base UI's group needs a string value per toggle; the index is stable for a given set of children.
const toggleValue = (index: number) => String(index);

const NOOP = () => {};

/**
 * ButtonGroup under `design="nucleon"`: a group of ButtonToggles becomes Nucleon's ToggleGroup,
 * anything else Nucleon's Actions cluster. See MAPPING in NucleonButtonGroup.map.ts.
 */
const NucleonButtonGroup = ({
  className,
  style,
  children,
  title,
  description,
  size,
  fullWidth,
  buttonsPosition = 'center',
  disabled,
  splitMode,
  error,
}: ButtonGroupProps) => {
  const dropped = droppedGroupProps({ disabled, splitMode, error });
  const droppedKey = dropped.join('|');
  // biome-ignore lint/correctness/useExhaustiveDependencies: warn once per set of dropped props
  useEffect(() => {
    for (const prop of dropped) {
      designCompatWarning(
        'ds-button-group',
        prop,
        'Nucleon has no attached or split group; the buttons sit apart.',
      );
    }
  }, [droppedKey]);

  const nodes = flattenFragments(children).map((child) =>
    size && isValidElement<{ size?: typeof size }>(child)
      ? cloneElement(child, { size })
      : child,
  );
  const innerClassName = groupClassName(size);
  const toggles = nodes.length > 0 && nodes.every(isToggle) ? nodes : null;

  const row = toggles ? (
    <S.ToggleGroup
      className={innerClassName}
      variant={toToggleGroupVariant(toggles.map((node) => node.props.type))}
      isMultiple
      value={toggles.flatMap((node, index) =>
        node.props.activated ? [toggleValue(index)] : [],
      )}
      onValueChange={NOOP}
      data-position={buttonsPosition}
      $fullWidth={fullWidth}
    >
      {toggles.map((node, index) =>
        cloneElement(node, { value: toggleValue(index) }),
      )}
    </S.ToggleGroup>
  ) : (
    <S.Actions
      className={innerClassName}
      align={toActionsAlign(buttonsPosition)}
      data-position={buttonsPosition}
      $fullWidth={fullWidth}
    >
      {nodes}
    </S.Actions>
  );

  return (
    <S.Group
      className={['ds-button-group', className].filter(Boolean).join(' ')}
      style={style}
      $fullWidth={fullWidth}
    >
      {title && (
        <Text size="sm" weight="medium" render={<h4 />}>
          {title}
        </Text>
      )}
      {row}
      {description && <Description>{description}</Description>}
    </S.Group>
  );
};

export default NucleonButtonGroup;
