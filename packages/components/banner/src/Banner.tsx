import React, { useState } from 'react';

import { resolveCustomColor, useStableId } from '@synerise/ds-utils';

import { DEFAULT_LABEL_COLOR, DEFAULT_VARIANT } from './Banner.const';
import * as S from './Banner.styles';
import type { BannerLayout, BannerProps } from './Banner.types';
import {
  BannerBar,
  BannerContent,
  BannerControls,
  BannerHeading,
} from './components';
import { useCrossFade, useTexts } from './hooks';
import { resolveBackground } from './utils/resolveBackground';
import { splitBarActionProps } from './utils/splitBarActionProps';

const Banner = (props: BannerProps) => {
  const { config, rest } = splitBarActionProps(props);
  const {
    onClose,
    variant = DEFAULT_VARIANT,
    icon,
    label,
    labelColor,
    title,
    description,
    image,
    actions,
    background,
    texts,
    className,
    ...htmlAttributes
  } = rest;
  const isExpandable = config.barAction === 'expand';
  const controlledExpanded = isExpandable ? config.expanded : undefined;
  const allTexts = useTexts(texts);
  const contentId = useStableId();
  const [uncontrolledExpanded, setUncontrolledExpanded] = useState(
    isExpandable ? Boolean(config.defaultExpanded) : false,
  );
  const expanded = controlledExpanded ?? uncontrolledExpanded;
  const { displayed, phase, onAnimationEnd } = useCrossFade(expanded);

  const hasContent = Boolean(description || image || actions);
  const getLayout = (isExpanded: boolean): BannerLayout => {
    if (config.barAction === 'expand') {
      return isExpanded ? 'content' : 'bar';
    }
    if (config.barAction === 'readMore') {
      return 'bar';
    }
    return hasContent ? 'content' : 'bar';
  };
  const layout = getLayout(displayed);
  const resolvedLabelColor = labelColor
    ? (resolveCustomColor(labelColor, DEFAULT_LABEL_COLOR) ??
      DEFAULT_LABEL_COLOR)
    : DEFAULT_LABEL_COLOR;
  const backdrop = resolveBackground(background, layout);
  const readMore =
    config.barAction === 'readMore' ? config.readMore : undefined;
  const hasControls = isExpandable || Boolean(readMore) || Boolean(onClose);

  const handleToggle = () => {
    const nextExpanded = !expanded;
    if (controlledExpanded === undefined) {
      setUncontrolledExpanded(nextExpanded);
    }
    if (isExpandable) {
      config.onExpandedChange?.(nextExpanded);
    }
  };

  const heading = (
    <BannerHeading
      layout={layout}
      label={label}
      labelColor={resolvedLabelColor}
      title={
        isExpandable && layout === 'content'
          ? (config.expandedTitle ?? title)
          : title
      }
    />
  );

  return (
    <S.BannerWrapper
      {...htmlAttributes}
      className={['ds-banner', className].filter(Boolean).join(' ')}
      data-layout={layout}
      $variant={variant}
    >
      {backdrop && (
        <S.BannerBackdrop
          className="ds-banner-backdrop"
          data-testid="banner-backdrop"
          aria-hidden
          style={{ background: backdrop }}
          $phase={phase}
        />
      )}
      <S.BannerSurface
        id={contentId}
        className={`ds-banner-${layout}`}
        $layout={layout}
        $phase={phase}
        onAnimationEnd={onAnimationEnd}
      >
        {layout === 'bar' ? (
          <BannerBar icon={icon} heading={heading} />
        ) : (
          <BannerContent
            icon={icon}
            image={image}
            heading={heading}
            description={description}
            actions={actions}
          />
        )}
      </S.BannerSurface>
      {hasControls && (
        <BannerControls
          layout={layout}
          texts={allTexts}
          contentId={contentId}
          expanded={isExpandable ? expanded : undefined}
          readMore={readMore}
          onToggle={handleToggle}
          onClose={onClose}
        />
      )}
    </S.BannerWrapper>
  );
};

export default Banner;
