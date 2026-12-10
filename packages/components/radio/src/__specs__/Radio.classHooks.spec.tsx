import React from 'react';

import { renderWithProvider } from '@synerise/ds-core/testing';

import Radio from '../index';

describe('Radio class hooks', () => {
  it('pairs the checked and disabled radio hooks with ds-radio twins', () => {
    const { container } = renderWithProvider(
      <Radio value="a" label="A" checked disabled />,
    );

    expect(container.querySelector('.ds-radio')).toHaveClass(
      'ant-radio-wrapper-checked',
      'ds-radio-checked',
      'ant-radio-wrapper-disabled',
      'ds-radio-disabled',
    );
    expect(container.querySelector('.ds-radio-box')).toHaveClass(
      'ant-radio-checked',
      'ds-radio-box-checked',
      'ant-radio-disabled',
      'ds-radio-box-disabled',
    );
  });

  it('omits the state hooks on an unchecked, enabled radio', () => {
    const { container } = renderWithProvider(<Radio value="a" label="A" />);

    expect(container.querySelector('.ds-radio')?.className).not.toMatch(
      /-(checked|disabled)\b/,
    );
    expect(container.querySelector('.ds-radio-box')?.className).not.toMatch(
      /-(checked|disabled)\b/,
    );
  });

  it('pairs the radio button and its inner span hooks with ds-radio-button twins', () => {
    const { container } = renderWithProvider(
      <Radio.Group value="a" buttonStyle="solid">
        <Radio.Button value="a">A</Radio.Button>
        <Radio.Button value="b" disabled>
          B
        </Radio.Button>
      </Radio.Group>,
    );

    const [checked, disabled] = Array.from(
      container.querySelectorAll('.ds-radio-button'),
    );
    expect(checked).toHaveClass(
      'ant-radio-button-wrapper-checked',
      'ds-radio-button-checked',
    );
    expect(disabled).toHaveClass(
      'ant-radio-button-wrapper-disabled',
      'ds-radio-button-disabled',
    );
    expect(checked.querySelector('.ant-radio-button')).toHaveClass(
      'ds-radio-button-inner',
      'ant-radio-button-checked',
      'ds-radio-button-inner-checked',
    );
    expect(disabled.querySelector('.ant-radio-button')).toHaveClass(
      'ds-radio-button-inner',
      'ant-radio-button-disabled',
      'ds-radio-button-inner-disabled',
    );
  });

  it.each(['outline', 'solid'] as const)(
    'pairs the %s button style group hook with its ds-radio-group twin',
    (buttonStyle) => {
      const { container } = renderWithProvider(
        <Radio.Group buttonStyle={buttonStyle}>
          <Radio.Button value="a">A</Radio.Button>
        </Radio.Group>,
      );

      expect(container.querySelector('.ds-radio-group')).toHaveClass(
        `ant-radio-group-${buttonStyle}`,
        `ds-radio-group-${buttonStyle}`,
      );
    },
  );
});
