import React from 'react';

import { renderWithProvider } from '@synerise/ds-core/testing';
import { screen } from '@testing-library/react';

import Button from '../index';

const getButton = (): HTMLElement => screen.getByRole('button');

describe('Button class hooks', () => {
  it('pairs every ant-btn modifier with a ds-button twin', () => {
    renderWithProvider(
      <Button type="primary" size="large" block loading>
        Save
      </Button>,
    );

    expect(getButton()).toHaveClass(
      'ant-btn-primary',
      'ds-button-primary',
      'ant-btn-lg',
      'ds-button-lg',
      'ant-btn-block',
      'ds-button-block',
      'ant-btn-loading',
      'ds-button-loading',
    );
  });

  it('emits the small size hooks', () => {
    renderWithProvider(<Button size="small">Save</Button>);

    expect(getButton()).toHaveClass('ant-btn-sm', 'ds-button-sm');
  });

  it('omits the state hooks a default button does not have', () => {
    renderWithProvider(<Button>Save</Button>);

    expect(getButton()).toHaveClass('ant-btn-secondary', 'ds-button-secondary');
    expect(getButton().className).not.toMatch(
      /(ant-btn|ds-button)-(sm|lg|block|loading)\b/,
    );
  });

  it('keeps a consumer className', () => {
    renderWithProvider(<Button className="my-button">Save</Button>);

    expect(getButton()).toHaveClass('my-button', 'ds-button');
  });
});
