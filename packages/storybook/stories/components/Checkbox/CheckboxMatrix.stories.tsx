import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import Checkbox, { type CheckboxBaseProps } from '@synerise/ds-checkbox';

import { NUCLEON_MODE } from '../../utils/chromatic';

const CONTENTS: [string, CheckboxBaseProps][] = [
  ['solo', {}],
  ['label', { children: 'Label' }],
  ['description', { children: 'Label', description: 'Description' }],
  ['errorText', { children: 'Label', errorText: 'Error text' }],
  [
    'description + errorText',
    { children: 'Label', description: 'Description', errorText: 'Error text' },
  ],
  ['hasError', { children: 'Label', hasError: true }],
];

const STATES: [string, CheckboxBaseProps][] = [
  ['unchecked', { checked: false }],
  ['checked', { checked: true }],
  ['indeterminate', { checked: false, indeterminate: true }],
  ['disabled', { checked: false, disabled: true }],
  ['disabled checked', { checked: true, disabled: true }],
];

const cellStyle = { padding: 8, verticalAlign: 'top' } as const;

const meta: Meta = {
  title: 'Components/Checkbox/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every content × state of Checkbox, and a group, in both designs. */
export const CheckboxMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => (
    <div>
      <table>
        <thead>
          <tr>
            <th />
            {STATES.map(([state]) => (
              <th key={state} style={cellStyle}>
                {state}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CONTENTS.map(([content, contentProps]) => (
            <tr key={content}>
              <th style={cellStyle}>{content}</th>
              {STATES.map(([state, stateProps]) => (
                <td key={state} style={cellStyle}>
                  <Checkbox {...contentProps} {...stateProps} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <h4>Checkbox.Group</h4>
      <Checkbox.Group value={['B']}>
        <Checkbox value="A">Label A</Checkbox>
        <Checkbox value="B">Label B</Checkbox>
        <Checkbox value="C" description="Description">
          Label C
        </Checkbox>
      </Checkbox.Group>
    </div>
  ),
};
