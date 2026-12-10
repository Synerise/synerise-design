import React from 'react';

import Button from '@synerise/ds-button';
import { renderWithProvider } from '@synerise/ds-core/testing';

import ButtonGroup from '../';

describe('ButtonGroup class hooks', () => {
  it('pairs the inner ant-btn-group div and its size with ds-button-group twins', () => {
    const { container } = renderWithProvider(
      <ButtonGroup size="large">
        <Button>One</Button>
      </ButtonGroup>,
    );

    const inner = container.querySelector('.ds-button-group-inner');
    expect(inner).toHaveClass(
      'ant-btn-group',
      'ds-button-group-inner',
      'ant-btn-group-lg',
      'ds-button-group-lg',
    );
    expect(inner?.parentElement).toHaveClass('ds-button-group');
  });

  it('omits the size hooks without a size', () => {
    const { container } = renderWithProvider(
      <ButtonGroup>
        <Button>One</Button>
      </ButtonGroup>,
    );

    const inner = container.querySelector('.ds-button-group-inner');
    expect(inner?.className).not.toMatch(/-(sm|lg)\b/);
  });
});
