import React from 'react';

import { renderWithProvider } from '@synerise/ds-core/testing';

import Checkbox from '../index';

const getBox = (container: HTMLElement): Element | null =>
  container.querySelector('.ds-checkbox-box');

describe('Checkbox class hooks', () => {
  it('pairs the checked and disabled box hooks with ds-checkbox-box twins', () => {
    const { container } = renderWithProvider(
      <Checkbox checked disabled>
        Label
      </Checkbox>,
    );

    expect(getBox(container)).toHaveClass(
      'ant-checkbox-checked',
      'ds-checkbox-box-checked',
      'ant-checkbox-disabled',
      'ds-checkbox-box-disabled',
    );
  });

  it('pairs the indeterminate box hook with its ds-checkbox-box twin', () => {
    const { container } = renderWithProvider(
      <Checkbox indeterminate>Label</Checkbox>,
    );

    expect(getBox(container)).toHaveClass(
      'ant-checkbox-indeterminate',
      'ds-checkbox-box-indeterminate',
    );
  });

  it('omits the state hooks on an unchecked, enabled box', () => {
    const { container } = renderWithProvider(<Checkbox>Label</Checkbox>);

    expect(getBox(container)?.className).not.toMatch(
      /-(checked|indeterminate|disabled)\b/,
    );
  });
});
