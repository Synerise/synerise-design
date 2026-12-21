import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import styled from 'styled-components';

import {
  designCompatWarning,
  LegacyDesignScope,
  OuterDesignScope,
} from '@synerise/ds-core';
import { renderWithProvider } from '@synerise/ds-core/testing';
import {
  Description as BaseDescription,
  ErrorText as BaseErrorText,
} from '@synerise/ds-typography';

import * as Legacy from '../../FormField.styles';
import FormField, {
  ContentAboveElement,
  ContentBelowElement,
  FormFieldLabel,
} from '../../index';
import { hasFrame, labelTooltip, MAPPING } from '../NucleonFormField.map';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

/** The static class a styled component's selector targets. */
const hook = (component: object) => String(component).slice(1);

beforeEach(() => {
  vi.mocked(designCompatWarning).mockClear();
});

describe('labelTooltip', () => {
  it('has no tooltip without words', () => {
    expect(labelTooltip(undefined)).toBeUndefined();
    expect(labelTooltip('', { placement: 'bottom' })).toBeUndefined();
  });

  it('lets tooltipConfig.title win over tooltip, as the legacy spread did', () => {
    expect(labelTooltip('Tip', { title: 'Config' })).toMatchObject({
      title: 'Config',
    });
  });

  it('keeps the description and names the props it drops', () => {
    expect(
      labelTooltip('Tip', {
        description: 'More',
        placement: 'bottom',
        trigger: 'click',
      }),
    ).toEqual({
      title: 'Tip',
      description: 'More',
      dropped: ['placement', 'trigger'],
    });
  });
});

describe('hasFrame', () => {
  it.each([
    [{}, false],
    [{ label: 'Name' }, true],
    [{ rightSide: '0/10' }, true],
    [{ description: 'Hint' }, true],
    [{ errorText: 'Wrong' }, true],
  ])('%o frames: %s', (props, expected) => {
    expect(hasFrame(props)).toBe(expected);
  });
});

describe('MAPPING', () => {
  it('has a row for every legacy part', () => {
    expect(MAPPING.map((row) => row.was)).toEqual(
      expect.arrayContaining([
        'label, id',
        'tooltip, tooltipConfig',
        'rightSide',
        'description',
        'errorText',
      ]),
    );
  });
});

// Neither design takes a ref (FormField is a plain function component), so checkDesignContract,
// which needs one, does not apply; these keep the rest of its contract.
describe('FormField DOM contract', () => {
  it.each([
    ['legacy', {}],
    ['legacy', { label: 'Name' }],
    ['nucleon', {}],
    ['nucleon', { label: 'Name' }],
  ] as const)(
    '[%s %o] keeps className, style, test id and the root node',
    (design, props) => {
      const element = (
        <FormField
          {...props}
          className="caller"
          style={{ marginTop: '7px' }}
          data-testid="field"
        >
          <input />
        </FormField>
      );
      const view = renderWithProvider(element, undefined, { design });
      const root = screen.getByTestId('field');

      expect(root).toHaveClass('caller');
      expect(root.style.marginTop).toBe('7px');
      expect(root).toHaveClass(hook(Legacy.FormFieldWrapper));
      view.rerender(element);
      expect(screen.getByTestId('field')).toBe(root);
    },
  );

  it('puts the ds-form-field class on the Nucleon root', () => {
    renderNucleon(<FormField data-testid="field" label="Name" />);

    expect(screen.getByTestId('field')).toHaveClass('ds-form-field');
  });

  it('keeps a styled(FormField) override on the Nucleon root', () => {
    const Spaced = styled(FormField)`
      gap: 9px;
    `;
    renderNucleon(<Spaced data-testid="field" label="Name" />);

    expect(getComputedStyle(screen.getByTestId('field')).gap).toBe('9px');
  });
});

describe('FormField under design="nucleon"', () => {
  it('keeps the two plain divs when there is nothing to frame', () => {
    renderNucleon(
      <FormField data-testid="field">
        <input aria-label="Value" />
      </FormField>,
    );
    const root = screen.getByTestId('field');

    expect(root).not.toHaveAttribute('data-slot');
    expect(root.children).toHaveLength(1);
    expect(root.firstElementChild).toContainElement(screen.getByRole('textbox'));
  });

  it('frames the control in a Nucleon FormField', () => {
    renderNucleon(
      <FormField data-testid="field" label="Name">
        <input />
      </FormField>,
    );

    expect(screen.getByTestId('field')).toHaveAttribute(
      'data-slot',
      'form-field',
    );
  });

  it('points the Nucleon Label at id', () => {
    renderNucleon(
      <FormField label="Name" id="name-input">
        <input id="name-input" />
      </FormField>,
    );
    const label = screen.getByText('Name').closest('label');

    expect(label).toHaveAttribute('data-slot', 'label');
    expect(label).toHaveAttribute('for', 'name-input');
    expect(screen.getByLabelText('Name')).toBe(screen.getByRole('textbox'));
  });

  it('generates the id when none is given', () => {
    renderNucleon(<FormField label="Name" />);

    expect(screen.getByText('Name').closest('label')?.htmlFor).toBeTruthy();
  });

  it('shows the hint, then the error, both as divs', () => {
    renderNucleon(
      <FormField description="Hint" errorText="Wrong">
        <input />
      </FormField>,
    );
    const hint = screen.getByText('Hint');
    const error = screen.getByText('Wrong');

    expect(hint.tagName).toBe('DIV');
    expect(hint).toHaveAttribute('data-slot', 'description');
    expect(error.tagName).toBe('DIV');
    expect(error).toHaveAttribute('data-tone', 'destructive');
    expect(
      hint.compareDocumentPosition(error) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('puts the error in a polite live region that is there before it', () => {
    const view = renderNucleon(
      <FormField data-testid="field" label="Name">
        <input />
      </FormField>,
    );
    const region = screen
      .getByTestId('field')
      .querySelector('.ds-form-field-error-region');

    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(region).toBeEmptyDOMElement();

    view.rerender(
      <FormField data-testid="field" label="Name" errorText="Wrong">
        <input />
      </FormField>,
    );
    expect(region).toContainElement(screen.getByText('Wrong'));
  });

  it('marks the field invalid with an error', () => {
    renderNucleon(
      <FormField data-testid="field" errorText="Wrong">
        <input />
      </FormField>,
    );

    const root = screen.getByTestId('field');

    expect(root).toHaveAttribute('data-invalid');
    // Nucleon's own error line stays empty, so it adds no gap under ours.
    expect(
      root.querySelector('[data-slot="form-field-error"]'),
    ).toBeEmptyDOMElement();
  });

  it('keeps the selector hooks the E2E suites and apps use', () => {
    renderNucleon(
      <FormField label="Name" description="Hint" errorText="Wrong" rightSide="3">
        <input />
      </FormField>,
    );
    const row = screen.getByText('Name').closest('.ds-form-field-label-row');

    expect(row?.tagName).toBe('DIV');
    expect(row).toHaveClass(hook(Legacy.ContentAbove));
    // ".../ancestor::div[ContentAbove]/following-sibling::div//input"
    expect(row?.nextElementSibling?.tagName).toBe('DIV');
    expect(row?.nextElementSibling).toHaveClass(
      hook(Legacy.FormFieldComponent),
    );
    expect(row?.nextElementSibling).toContainElement(
      screen.getByRole('textbox'),
    );
    expect(screen.getByText('Name').closest('label')).toHaveClass(
      'ds-form-field-label',
      hook(Legacy.FormFieldLabelWrapper),
    );
    expect(screen.getByText('Wrong')).toHaveClass(
      'ds-form-field-error',
      hook(Legacy.ErrorText),
      hook(BaseErrorText),
    );
    expect(screen.getByText('Hint')).toHaveClass(
      'ds-form-field-description',
      hook(Legacy.Description),
      hook(BaseDescription),
    );
  });

  it('applies an app override written against a legacy part', () => {
    const Hidden = styled.div`
      ${Legacy.ErrorText} {
        display: none;
      }
    `;
    renderNucleon(
      <Hidden>
        <FormField errorText="Wrong">
          <input />
        </FormField>
      </Hidden>,
    );

    expect(getComputedStyle(screen.getByText('Wrong')).display).toBe('none');
  });

  it('puts rightSide at the end of the label row, outside the label', () => {
    renderNucleon(<FormField label="Name" rightSide="3 / 10" />);
    const right = screen.getByText('3 / 10');

    expect(right.closest('label')).toBeNull();
    expect(right.closest('.ds-form-field-right-side')).toHaveClass(
      hook(Legacy.RightSide),
    );
  });

  it('keeps a row for rightSide without a label', () => {
    renderNucleon(<FormField rightSide="3 / 10" />);

    expect(screen.getByText('3 / 10')).toBeInTheDocument();
    expect(document.querySelector('label')).toBeNull();
  });
});

describe('the label tooltip under design="nucleon"', () => {
  it('opens the info tooltip with its title and description', async () => {
    renderNucleon(
      <FormField
        label="Name"
        tooltip="Tip"
        tooltipConfig={{ description: 'More' }}
      />,
    );
    const trigger = screen.getByTestId('label-tooltip-trigger');

    expect(trigger.tagName).toBe('SPAN');
    expect(trigger.closest('[data-slot="label-trailing"]')).not.toBeNull();
    await userEvent.hover(trigger);
    await waitFor(() =>
      expect(screen.getByRole('tooltip')).toHaveTextContent('TipMore'),
    );
  });

  it('warns once about the tooltipConfig props it drops', () => {
    renderNucleon(
      <FormField
        label="Name"
        tooltip="Tip"
        tooltipConfig={{ placement: 'bottom' }}
      />,
    );

    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-form-field',
      'tooltipConfig.placement',
      expect.any(String),
    );
  });

  it('shows no info glyph without words', () => {
    renderNucleon(<FormField label="Name" />);

    expect(screen.queryByTestId('label-tooltip-trigger')).toBeNull();
  });

  it('shows the whole name while it is cut off', async () => {
    const widths = vi
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockReturnValue(300);
    const box = vi
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockReturnValue(100);
    renderNucleon(<FormField label="A rather long field name" />);
    const label = screen.getByText('A rather long field name').closest('label');

    await userEvent.hover(label as HTMLElement);
    await waitFor(() =>
      expect(screen.getAllByText('A rather long field name')).toHaveLength(2),
    );
    widths.mockRestore();
    box.mockRestore();
  });

  it('shows no name tooltip while the name fits', async () => {
    renderNucleon(<FormField label="Name" />);
    const label = screen.getByText('Name').closest('label');

    await userEvent.hover(label as HTMLElement);
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(screen.getAllByText('Name')).toHaveLength(1);
  });
});

describe('the parts on their own under design="nucleon"', () => {
  it('FormFieldLabel: label wins over children, attributes on the <label>', () => {
    renderNucleon(
      <FormFieldLabel
        label="Name"
        id="x"
        className="caller"
        data-testid="label"
      >
        Child
      </FormFieldLabel>,
    );
    const label = screen.getByTestId('label');

    expect(label.tagName).toBe('LABEL');
    expect(label).toHaveClass('caller');
    expect(label).toHaveAttribute('for', 'x');
    expect(label).toHaveTextContent('Name');
    expect(screen.queryByText('Child')).toBeNull();
  });

  it('FormFieldLabel: calls the caller\'s handlers and still opens the name tooltip', async () => {
    const widths = vi
      .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
      .mockReturnValue(300);
    const box = vi
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockReturnValue(100);
    const onMouseEnter = vi.fn();
    renderNucleon(<FormFieldLabel label="Long" onMouseEnter={onMouseEnter} />);

    await userEvent.hover(screen.getByText('Long'));
    expect(onMouseEnter).toHaveBeenCalled();
    await waitFor(() => expect(screen.getAllByText('Long')).toHaveLength(2));
    widths.mockRestore();
    box.mockRestore();
  });

  it('FormFieldLabel: children without a label, nothing without either', () => {
    const view = renderNucleon(<FormFieldLabel>Child</FormFieldLabel>);
    expect(screen.getByText('Child').closest('label')).not.toBeNull();

    view.rerender(<FormFieldLabel />);
    expect(document.querySelector('label')).toBeNull();
  });

  it('FormFieldLabel: a styled() override lands on the label', () => {
    const Spaced = styled(FormFieldLabel)`
      margin-left: 6px;
    `;
    renderNucleon(<Spaced label="Name" />);

    expect(
      getComputedStyle(screen.getByText('Name').closest('label') as Element)
        .marginLeft,
    ).toBe('6px');
  });

  it('ContentAboveElement: nothing without a label or rightSide', () => {
    const { container } = renderNucleon(<ContentAboveElement />);

    expect(container.querySelector('.ds-form-field-label-row')).toBeNull();
  });

  it('ContentBelowElement: hint then error, nothing without either', () => {
    const view = renderNucleon(
      <ContentBelowElement description="Hint" errorText="Wrong" />,
    );
    const hint = screen.getByText('Hint');

    expect(hint.nextElementSibling).toBe(screen.getByText('Wrong'));
    expect(hint.parentElement).toHaveClass(hook(Legacy.ContentBelow));

    view.rerender(<ContentBelowElement />);
    expect(screen.queryByText('Hint')).toBeNull();
  });
});

// Not yet adapted packages render FormField / FormFieldLabel inside their adapters' legacy fallbacks.
describe('inside a legacy fallback under design="nucleon"', () => {
  it('renders the legacy parts inside LegacyDesignScope', () => {
    renderNucleon(
      <LegacyDesignScope>
        <FormField data-testid="field" label="Name" errorText="Wrong" />
        <FormFieldLabel label="Alone" />
      </LegacyDesignScope>,
    );

    expect(screen.getByTestId('field')).not.toHaveAttribute('data-slot');
    expect(screen.getByText('Name').closest('label')).not.toHaveAttribute(
      'data-slot',
    );
    expect(screen.getByText('Alone').closest('label')).not.toHaveAttribute(
      'data-slot',
    );
  });

  it('renders Nucleon again for consumer content in OuterDesignScope', () => {
    renderNucleon(
      <LegacyDesignScope>
        <OuterDesignScope>
          <FormField data-testid="field" label="Name" />
        </OuterDesignScope>
      </LegacyDesignScope>,
    );

    expect(screen.getByTestId('field')).toHaveAttribute(
      'data-slot',
      'form-field',
    );
  });
});

describe('legacy design', () => {
  it('still renders the legacy parts', () => {
    renderWithProvider(
      <FormField label="Name" errorText="Wrong" description="Hint" />,
    );
    const error = screen.getByText('Wrong');

    // The legacy order: the error above the hint.
    expect(
      error.compareDocumentPosition(screen.getByText('Hint')) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByText('Name').closest('label')).not.toHaveAttribute(
      'data-slot',
    );
  });
});
