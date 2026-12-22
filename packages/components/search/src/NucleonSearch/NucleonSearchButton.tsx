import React from 'react';

import Button from '@synerise/ds-button';
import Icon, { SearchM } from '@synerise/ds-icon';

import type { SearchButtonProps } from '../Elements/SearchButton/SearchButton.types';

/**
 * The search toggle under `design="nucleon"`: a ghost single-icon ds-button, which renders Nucleon's
 * Button. The legacy wrapper's padding and icon colours are not rebuilt, so `inputFocused` is unused.
 */
export const NucleonSearchButton = ({
  inputOpen,
  hidden,
  onClick,
  clickable,
  disabled,
}: SearchButtonProps) =>
  hidden ? null : (
    <Button
      mode="single-icon"
      type="ghost"
      disabled={disabled}
      className={inputOpen ? 'btn-search-open' : 'btn-search'}
      data-testid="btn"
      {...(clickable && !disabled && { onClick })}
    >
      <Icon component={<SearchM />} />
    </Button>
  );

export default NucleonSearchButton;
