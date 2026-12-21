import React from 'react';
import styled from 'styled-components';
import { useDesign } from '../../DSProvider/ThemeProvider/DesignContext';
import renderWithProvider from './renderWithProvider';

const Div = styled.div`
  color: ${(props): string => props.theme.palette['red-800']};
`;

const Component: React.FC = () => <Div>test</Div>;

describe('renderWithProvider', () => {
  it('shoud render with theme provider', () => {
    const C = renderWithProvider(<Component />);
    expect(C).toBeTruthy();
  });
});

describe('renderWithProvider rerender', () => {
  it('keeps the provider props', () => {
    const Probe = ({ label }: { label: string }) => (
      <span data-testid="probe">{`${label}:${useDesign()}`}</span>
    );
    const { getByTestId, rerender } = renderWithProvider(
      <Probe label="first" />,
      undefined,
      { design: 'nucleon' },
    );

    rerender(<Probe label="second" />);

    expect(getByTestId('probe')).toHaveTextContent('second:nucleon');
  });
});
