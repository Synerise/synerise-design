import React from 'react';

import Button from '@synerise/ds-button';
import Icon, { CodeM, FullScreenM, ShowM } from '@synerise/ds-icon';

import * as S from '../RichText.styles';
import type { BottomBarProps } from '../RichText.types';

export const BottomBar = ({
  texts,
  showMarkdownToggle,
  isMarkdownSource,
  onMarkdownSourceToggle,
  showFullscreenButton,
  onFullscreenOpen,
  fullscreenButtonRef,
}: BottomBarProps) => (
  <S.BottomBar
    className="ds-rich-text-bottom-bar"
    data-testid="rich-text-bottom-bar"
  >
    {showMarkdownToggle && (
      <Button
        type="ghost"
        mode="icon-label"
        icon={<Icon component={isMarkdownSource ? <ShowM /> : <CodeM />} />}
        onClick={onMarkdownSourceToggle}
      >
        {isMarkdownSource ? texts.preview : texts.markdown}
      </Button>
    )}
    {showFullscreenButton && (
      <S.BottomBarEnd>
        <Button
          ref={fullscreenButtonRef}
          type="ghost"
          mode="icon-label"
          icon={<Icon component={<FullScreenM />} />}
          onClick={onFullscreenOpen}
        >
          {texts.fullscreen}
        </Button>
      </S.BottomBarEnd>
    )}
  </S.BottomBar>
);
