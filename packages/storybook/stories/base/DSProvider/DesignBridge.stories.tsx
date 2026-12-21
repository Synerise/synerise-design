import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import styled from 'styled-components';

import { DESIGN_BRIDGE } from '@synerise/ds-core';
import { tokens as lightTokens } from '@synerise/ds-tokens/light';

const Table = styled.table`
  border-collapse: collapse;
  font-size: 13px;
  color: var(--ds-color-text-base-default);

  th,
  td {
    padding: 4px 12px;
    border-bottom: 1px solid var(--ds-color-border-base-default);
    text-align: left;
  }
`;

const Swatch = styled.span<{ $color: string }>`
  display: inline-block;
  width: 40px;
  height: 20px;
  border: 1px solid var(--ds-color-border-base-strong);
  border-radius: 4px;
  background: ${(props) => props.$color};
`;

const SEMANTIC_COLOR =
  /^--ds-color-(background|text|icon|border|focus)-(?!custom|ordered|translucent)/;

const unbridged = Object.keys(lightTokens).filter(
  (token) => SEMANTIC_COLOR.test(token) && !(token in DESIGN_BRIDGE),
);

/**
 * The review sheet for the design bridge: under `design="nucleon"` each DS semantic colour token
 * on the left is redirected to the Nucleon token on the right. `nearest` rows are UX's to confirm.
 */
const meta: Meta = {
  title: 'Introduction/DSProvider/Design bridge',
  parameters: { layout: 'padded' },
};

export default meta;

export const Mapping: StoryObj = {
  render: () => (
    <Table>
      <thead>
        <tr>
          <th>DS token</th>
          <th>Legacy</th>
          <th>Nucleon</th>
          <th>Nucleon token</th>
          <th>Match</th>
        </tr>
      </thead>
      <tbody>
        {Object.entries(DESIGN_BRIDGE).map(([dsToken, [nucleon, match]]) => (
          <tr key={dsToken}>
            <td>{dsToken}</td>
            <td>
              <Swatch $color={lightTokens[dsToken]} />
            </td>
            <td>
              <Swatch $color={`var(--nucleon-${nucleon})`} />
            </td>
            <td>{nucleon}</td>
            <td>{match}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  ),
};

export const Unbridged: StoryObj = {
  render: () => (
    <Table>
      <thead>
        <tr>
          <th>DS token that keeps its legacy value</th>
          <th>Legacy</th>
        </tr>
      </thead>
      <tbody>
        {unbridged.map((token) => (
          <tr key={token}>
            <td>{token}</td>
            <td>
              <Swatch $color={lightTokens[token]} />
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  ),
};
