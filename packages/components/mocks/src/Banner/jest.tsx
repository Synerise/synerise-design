import React from 'react';

import type { BannerProps } from '@synerise/ds-banner';

export type MockBannerProps = BannerProps & {
  'data-testid'?: string;
};

export const mockBanner = () => {
  jest.mock('@synerise/ds-banner', () => ({
    __esModule: true,
    default: jest.fn(
      ({
        children,
        className,
        variant,
        label,
        title,
        description,
        image,
        actions,
        onClose,
        'data-testid': dataTestId,
        ...props
      }: MockBannerProps) => {
        const testId = dataTestId || 'ds-banner';
        const isExpandable = props.barAction === 'expand';
        const expanded = isExpandable
          ? Boolean(props.expanded ?? props.defaultExpanded)
          : undefined;
        const readMore =
          props.barAction === 'readMore' ? props.readMore : undefined;

        return (
          <div
            className={`ds-banner ${className || ''}`}
            data-testid={testId}
            data-variant={variant || 'outlined'}
          >
            {label && <div data-testid={`${testId}-label`}>{label}</div>}
            {title && <div data-testid={`${testId}-title`}>{title}</div>}
            {description && (
              <div data-testid={`${testId}-description`}>{description}</div>
            )}
            {image && <div data-testid={`${testId}-image`}>{image}</div>}
            {actions && <div data-testid={`${testId}-actions`}>{actions}</div>}
            {isExpandable && (
              <button
                type="button"
                aria-expanded={expanded}
                data-testid={`${testId}-toggle`}
                onClick={() =>
                  props.barAction === 'expand' &&
                  props.onExpandedChange?.(!expanded)
                }
              >
                {expanded ? 'Show less' : 'Show more'}
              </button>
            )}
            {readMore &&
              (readMore.href ? (
                <a
                  href={readMore.href}
                  target={readMore.target}
                  data-testid={`${testId}-read-more`}
                  onClick={readMore.onClick}
                >
                  {readMore.label ?? 'Learn more'}
                </a>
              ) : (
                <button
                  type="button"
                  data-testid={`${testId}-read-more`}
                  onClick={readMore.onClick}
                >
                  {readMore.label ?? 'Learn more'}
                </button>
              ))}
            {onClose && (
              <button
                type="button"
                data-testid={`${testId}-close`}
                onClick={onClose}
              >
                Close
              </button>
            )}
            {children}
          </div>
        );
      },
    ),
  }));
};

export const mockBannerMinimal = () => {
  jest.mock('@synerise/ds-banner', () => ({
    __esModule: true,
    default: jest.fn(() => null),
  }));
};
