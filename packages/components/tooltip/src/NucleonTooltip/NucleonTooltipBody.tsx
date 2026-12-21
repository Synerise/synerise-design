import '@synerise/nucleon/Kbd/styles';
import '@synerise/nucleon/ScrollArea/styles';

import React, { type ReactNode } from 'react';

import { toNucleonIcon } from '@synerise/ds-core';
import { Kbd, KbdGroup } from '@synerise/nucleon/Kbd';
import { ScrollArea } from '@synerise/nucleon/ScrollArea';

import type { TooltipProps } from '../Tooltip.types';
import { OWNER } from './NucleonTooltip.map';
import * as S from './NucleonTooltip.styles';

type NucleonTooltipBodyProps = Pick<
  TooltipProps,
  'type' | 'title' | 'description' | 'icon' | 'status' | 'image' | 'button'
> & {
  /** Shortcut keys that are not text, shown as caps after the title. */
  keyNodes: ReactNode[];
};

const KeyCaps = ({ keys }: { keys: ReactNode[] }) => {
  const caps = keys.map((key, index) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: the keys are a fixed sequence, and a key can repeat
    <Kbd key={index} tone="inherit" className={S.LEGACY_HOOKS.key}>
      {key}
    </Kbd>
  ));
  return caps.length > 1 ? (
    <KbdGroup className={S.LEGACY_HOOKS.keys}>{caps}</KbdGroup>
  ) : (
    caps[0]
  );
};

/** What legacy's TooltipContent showed, in legacy's order, inside the Nucleon bubble. */
export const NucleonTooltipBody = ({
  type = 'default',
  title,
  description,
  icon,
  status,
  image,
  button,
  keyNodes,
}: NucleonTooltipBodyProps) => {
  const shownDescription = type !== 'default' && description;
  return (
    <S.Body className={S.LEGACY_HOOKS.content}>
      {status && <div className={S.LEGACY_HOOKS.status}>{status}</div>}
      {title && (
        <S.TitleLine className={S.LEGACY_HOOKS.title}>
          {icon && toNucleonIcon(icon, OWNER)}
          <S.TitleText className={S.LEGACY_HOOKS.titleText}>
            {title}
          </S.TitleText>
          {keyNodes.length > 0 && <KeyCaps keys={keyNodes} />}
        </S.TitleLine>
      )}
      {image && <S.Image className={S.LEGACY_HOOKS.image}>{image}</S.Image>}
      {shownDescription &&
        (type === 'largeScrollable' ? (
          <S.DescriptionScroll className={S.LEGACY_HOOKS.description}>
            <ScrollArea>{shownDescription}</ScrollArea>
          </S.DescriptionScroll>
        ) : (
          <div className={S.LEGACY_HOOKS.description}>{shownDescription}</div>
        ))}
      {button && (
        <S.Footer className={S.LEGACY_HOOKS.button}>{button}</S.Footer>
      )}
    </S.Body>
  );
};
