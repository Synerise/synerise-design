import React from 'react';

import Button from '@synerise/ds-button';
import Icon, {
  AngleDownS,
  AngleUpS,
  CloseM,
  ExternalLinkM,
} from '@synerise/ds-icon';
import Tooltip from '@synerise/ds-tooltip';

import * as S from '../../Banner.styles';
import type { BannerControlsProps } from '../../Banner.types';

const NEW_TAB_REL = 'noopener noreferrer';

export const BannerControls = ({
  onToggle,
  onClose,
  layout,
  texts,
  contentId,
  expanded,
  readMore,
}: BannerControlsProps) => {
  const isExpandable = expanded !== undefined;
  const opensInNewTab =
    Boolean(readMore?.href) && readMore?.target === '_blank';

  return (
    <S.BannerControls className="ds-banner-controls" $layout={layout}>
      {isExpandable && (
        <Button
          type="ghost-primary"
          mode="label-icon"
          aria-expanded={expanded}
          aria-controls={contentId}
          onClick={onToggle}
          icon={<Icon component={expanded ? <AngleUpS /> : <AngleDownS />} />}
        >
          {expanded ? texts.showLess : texts.showMore}
        </Button>
      )}
      {readMore && (
        <Button
          type="ghost-primary"
          mode="label-icon"
          href={readMore.href}
          target={readMore.href ? readMore.target : undefined}
          rel={opensInNewTab ? NEW_TAB_REL : undefined}
          onClick={readMore.onClick}
          icon={<Icon component={<ExternalLinkM />} />}
        >
          {readMore.label ?? texts.learnMore}
          {opensInNewTab && (
            <S.VisuallyHidden> {texts.opensInNewTab}</S.VisuallyHidden>
          )}
        </Button>
      )}
      {onClose && (
        <Tooltip title={texts.close}>
          <Button type="ghost" mode="single-icon" onClick={onClose}>
            <Icon component={<CloseM />} />
            <S.VisuallyHidden>{texts.close}</S.VisuallyHidden>
          </Button>
        </Tooltip>
      )}
    </S.BannerControls>
  );
};
