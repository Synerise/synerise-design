import '@synerise/nucleon/Button/styles';
import '@synerise/nucleon/Field/styles';
import '@synerise/nucleon/Icon/styles';

import React, {
  cloneElement,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { useIntl } from 'react-intl';

import { CloseS, ResizeArrowM } from '@synerise/ds-icon';
import Tooltip from '@synerise/ds-tooltip';
import { Button } from '@synerise/nucleon/Button';
import { FieldAddon } from '@synerise/nucleon/Field';
import { Icon } from '@synerise/nucleon/Icon';

export const ClearAddon = ({ onClear }: { onClear: () => void }) => (
  <FieldAddon side="trailing" className="ds-input-clear">
    <Button variant="ghost" size="icon-sm" aria-label="clear" onClick={onClear}>
      <Icon glyph={CloseS} />
    </Button>
  </FieldAddon>
);

const withTooltip = (node: ReactNode, title: ReactNode) =>
  title ? (
    <Tooltip title={title}>
      <span className="ds-input-icon">{node}</span>
    </Tooltip>
  ) : (
    node
  );

type IconsAddonProps = {
  icon1?: ReactElement;
  icon1Tooltip?: ReactNode;
  icon2?: ReactElement;
  icon2Tooltip?: ReactNode;
  isExpandable?: boolean;
  expandableTooltip?: ReactNode;
  onExpand?: (event: MouseEvent<HTMLButtonElement>) => void;
  onClick: () => void;
};

/** The caller's icons at the end of the box; a click on them focuses the input, as before. */
export const IconsAddon = ({
  icon1,
  icon1Tooltip,
  icon2,
  icon2Tooltip,
  isExpandable,
  expandableTooltip,
  onExpand,
  onClick,
}: IconsAddonProps) => {
  const { formatMessage } = useIntl();
  return (
    <FieldAddon side="trailing" className="ds-input-icons" onClick={onClick}>
      {isExpandable && (
        <Button
          variant="ghost"
          size="icon-sm"
          data-testid="ds-input-icon-expand"
          aria-label={formatMessage({
            id: 'DS.INPUT.EXPAND',
            defaultMessage: 'Expand',
          })}
          tooltip={expandableTooltip || false}
          onClick={onExpand}
        >
          <Icon glyph={ResizeArrowM} />
        </Button>
      )}
      {icon1 &&
        withTooltip(
          cloneElement(icon1, { className: 'icon icon1' }),
          icon1Tooltip,
        )}
      {icon2 &&
        withTooltip(
          cloneElement(icon2, { className: 'icon icon2' }),
          icon2Tooltip,
        )}
    </FieldAddon>
  );
};
