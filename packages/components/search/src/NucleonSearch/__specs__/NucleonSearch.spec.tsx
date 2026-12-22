import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import React, {
  type ComponentType,
  forwardRef,
  type Ref,
  useLayoutEffect,
  useRef,
} from 'react';

import Button from '@synerise/ds-button';
import { designCompatWarning } from '@synerise/ds-core';
import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import Search, {
  SearchButton,
  SearchHeader,
  SearchInput,
  type SearchInputProps,
} from '../../index';
import type { SearchProps } from '../../Search.types';
import {
  MAPPING,
  rootStyle,
  splitInputProps,
  toClearName,
} from '../NucleonSearch.map';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const PLACEHOLDER = 'Find a profile';
const CLEAR = 'Clear the query';

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const baseProps = (
  overrides: Partial<SearchInputProps> = {},
): SearchInputProps => ({
  value: '',
  onChange: vi.fn(),
  onClear: vi.fn(),
  placeholder: PLACEHOLDER,
  clearTooltip: CLEAR,
  ...overrides,
});

const searchRoot = () =>
  document.querySelector<HTMLElement>('[data-slot="search"]');
const box = () => screen.getByRole('searchbox');

beforeEach(() => {
  vi.mocked(designCompatWarning).mockClear();
});

describe('NucleonSearch map', () => {
  it.each([
    [CLEAR, { label: CLEAR }],
    [3, { label: '3' }],
    ['  ', {}],
    ['', {}],
    [undefined, {}],
    [null, {}],
    [false, {}],
  ])('toClearName(%s)', (clearTooltip, expected) => {
    expect(toClearName(clearTooltip)).toEqual(expected);
  });

  it('names the clear button with a node through the node', () => {
    const node = <b>Clear</b>;
    expect(toClearName(node)).toEqual({ node });
  });

  it('sorts inputProps into what the adapter honours and what it drops', () => {
    const onPressEnter = vi.fn();
    expect(
      splitInputProps({
        autoFocus: false,
        onPressEnter,
        className: 'one  two',
        style: { minWidth: 340, color: 'red' },
        id: 'query',
        'aria-describedby': 'hint',
        name: 'q',
        maxLength: undefined,
      }),
    ).toEqual({
      autoFocus: false,
      onPressEnter,
      onKeyDown: undefined,
      classNames: ['one', 'two'],
      sizeStyle: { minWidth: 340 },
      labels: { id: 'query', 'aria-describedby': 'hint' },
      dropped: ['name', 'style.color'],
    });
  });

  it('autofocuses by default, as the legacy input did', () => {
    expect(splitInputProps().autoFocus).toBe(true);
    expect(splitInputProps({}).classNames).toEqual([]);
  });

  it('fills the call site: a field takes the size keys, a collapsed search its open width', () => {
    expect(rootStyle(true, { minWidth: 340 })).toEqual({
      style: { '--nc-search-width': '100%', width: '100%', minWidth: 340 },
      dropped: [],
    });
    expect(rootStyle(false, {})).toEqual({
      style: { '--nc-search-width': '100%' },
      dropped: [],
    });
    expect(rootStyle(false, { width: 300, maxWidth: 400 })).toEqual({
      style: { '--nc-search-width': '300px' },
      dropped: ['style.maxWidth'],
    });
  });

  it('lists every row with where it went', () => {
    for (const row of MAPPING) {
      expect(row.was).toBeTruthy();
      expect(row.now).toBeTruthy();
    }
    expect(MAPPING.filter((row) => row.change === 'legacy')).toHaveLength(2);
  });
});

const setRef = (ref: Ref<Element>, element: Element | null) => {
  if (typeof ref === 'function') {
    ref(element);
  } else if (ref) {
    (ref as { current: Element | null }).current = element;
  }
};

/** SearchInput and Search take no ref in either design; this points one at the root they render. */
const withRootRef = <P extends object>(Component: ComponentType<P>) =>
  forwardRef<Element, P>((props, ref) => {
    const holder = useRef<HTMLSpanElement>(null);
    useLayoutEffect(() => {
      setRef(ref, holder.current?.firstElementChild ?? null);
    });
    return (
      <span ref={holder} style={{ display: 'contents' }}>
        <Component {...props} />
      </span>
    );
  });

// Neither component has a className or data-testid prop in either design (so styled() cannot
// reach it either); SearchInput has no style prop, and the legacy roots carry no ds-* class.
const NOT_IN_THE_API = [
  'className does not reach the root',
  'data-testid does not reach the root',
  'a styled() override does not reach the root',
];

describe('SearchInput design contract', () => {
  it('keeps one root across re-renders, with ds-search-input-root under Nucleon', () => {
    expect(
      checkDesignContract({
        name: 'search-input-root',
        Component: withRootRef(SearchInput),
        props: baseProps({ value: 'query' }),
      }).filter(
        (violation) =>
          ![
            ...NOT_IN_THE_API,
            'style does not reach the root',
            '[legacy] the root lacks the ds-search-input-root class',
          ].some((skip) => violation.endsWith(skip)),
      ),
    ).toEqual([]);
  });

  it('keeps the Search root and its style in both designs (legacy in both)', () => {
    expect(
      checkDesignContract({
        name: 'search',
        Component: withRootRef(Search),
        props: searchProps(),
      }).filter(
        (violation) =>
          ![...NOT_IN_THE_API, 'the root lacks the ds-search class'].some(
            (skip) => violation.endsWith(skip),
          ),
      ),
    ).toEqual([]);
  });
});

describe('SearchInput design switch', () => {
  it('renders the legacy input outside nucleon', () => {
    renderWithProvider(<SearchInput {...baseProps()} />);
    expect(document.querySelector('.search-input-wrapper')).not.toBeNull();
    expect(searchRoot()).toBeNull();
  });

  it('renders Nucleon Search under nucleon, folded to the button', () => {
    renderNucleon(<SearchInput {...baseProps()} />);
    expect(searchRoot()).toHaveAttribute('data-variant', 'collapsed');
    expect(searchRoot()).not.toHaveAttribute('data-expanded');
    expect(document.querySelector('.search-input-wrapper')).toBeNull();
    const button = screen.getByTestId('btn');
    expect(button).toHaveClass('btn-search');
    expect(button).toHaveAccessibleName(PLACEHOLDER);
  });
});

describe('NucleonSearchInput', () => {
  it('opens from the button, focuses the box and reports it', () => {
    const onToggle = vi.fn();
    const onButtonClick = vi.fn();
    renderNucleon(
      <SearchInput {...baseProps({ onToggle, onButtonClick })} />,
    );
    fireEvent.click(screen.getByTestId('btn'));
    expect(box()).toHaveFocus();
    expect(box()).toHaveClass('ds-search-input');
    expect(onToggle).toHaveBeenCalledWith(true);
    expect(onButtonClick).toHaveBeenCalledTimes(1);
  });

  it('fills the call-site box', () => {
    renderNucleon(<SearchInput {...baseProps()} />);
    expect(searchRoot()?.style.getPropertyValue('--nc-search-width')).toBe(
      '100%',
    );
  });

  it('opens at mount with a value and passes typing to onChange', () => {
    const props = baseProps({ value: 'ab' });
    renderNucleon(<SearchInput {...props} />);
    expect(searchRoot()).toHaveAttribute('data-expanded');
    fireEvent.change(box(), { target: { value: 'abc' } });
    expect(props.onChange).toHaveBeenCalledWith('abc');
    fireEvent.change(box(), { target: { value: '' } });
    expect(props.onChange).toHaveBeenLastCalledWith('');
    expect(props.onClear).not.toHaveBeenCalled();
  });

  it('calls onClear, not onChange, from the clear button, named by clearTooltip', () => {
    const props = baseProps({ value: 'ab' });
    renderNucleon(<SearchInput {...props} />);
    const clear = screen.getByTestId('clear');
    expect(clear).toHaveAccessibleName(CLEAR);
    fireEvent.click(clear);
    expect(props.onClear).toHaveBeenCalledTimes(1);
    expect(props.onChange).not.toHaveBeenCalled();
  });

  it('shows clearTooltip as a tooltip over the clear button while it is hovered or focused', async () => {
    const props = baseProps({ value: 'ab' });
    renderNucleon(<SearchInput {...props} />);
    const clear = screen.getByTestId('clear');
    expect(screen.queryByTestId('popover-tooltip-content')).toBeNull();
    fireEvent.mouseOver(clear);
    expect(
      await screen.findByTestId('popover-tooltip-content'),
    ).toHaveTextContent(CLEAR);
    fireEvent.mouseOut(clear, { relatedTarget: document.body });
    await waitFor(() =>
      expect(screen.queryByTestId('popover-tooltip-content')).toBeNull(),
    );
    fireEvent.focus(clear);
    expect(
      await screen.findByTestId('popover-tooltip-content'),
    ).toHaveTextContent(CLEAR);
    fireEvent.click(clear);
    expect(props.onClear).toHaveBeenCalledTimes(1);
  });

  it('shows no clear tooltip without clearTooltip', () => {
    renderNucleon(
      <SearchInput {...baseProps({ value: 'ab', clearTooltip: undefined })} />,
    );
    fireEvent.mouseOver(screen.getByTestId('clear'));
    expect(screen.queryByTestId('popover-tooltip-content')).toBeNull();
  });

  it('names the clear button with a node clearTooltip', () => {
    renderNucleon(
      <SearchInput
        {...baseProps({ value: 'ab', clearTooltip: <span>Wipe it</span> })}
      />,
    );
    expect(screen.getByTestId('clear')).toHaveAccessibleName('Wipe it');
  });

  it('calls onClear on Escape with a query, and folds on Escape when empty', () => {
    const onToggle = vi.fn();
    const props = baseProps({ value: 'ab', onToggle });
    const view = renderNucleon(<SearchInput {...props} />);
    fireEvent.keyDown(box(), { key: 'Escape' });
    expect(props.onClear).toHaveBeenCalledTimes(1);
    view.rerender(<SearchInput {...props} value="" />);
    fireEvent.keyDown(box(), { key: 'Escape' });
    expect(onToggle).toHaveBeenLastCalledWith(false);
    expect(screen.getByTestId('btn')).toHaveFocus();
  });

  it('stays open on blur without closeOnClickOutside', () => {
    renderNucleon(<SearchInput {...baseProps()} />);
    fireEvent.click(screen.getByTestId('btn'));
    fireEvent.blur(box());
    expect(searchRoot()).toHaveAttribute('data-expanded');
  });

  it('folds on a keyboard blur with closeOnClickOutside', () => {
    const onToggle = vi.fn();
    renderNucleon(
      <SearchInput {...baseProps({ closeOnClickOutside: true, onToggle })} />,
    );
    fireEvent.click(screen.getByTestId('btn'));
    fireEvent.blur(box());
    expect(searchRoot()).not.toHaveAttribute('data-expanded');
    expect(onToggle).toHaveBeenLastCalledWith(false);
  });

  it('folds after the pointer is released when a click elsewhere blurs it', () => {
    renderNucleon(<SearchInput {...baseProps({ closeOnClickOutside: true })} />);
    fireEvent.click(screen.getByTestId('btn'));
    fireEvent.mouseDown(document.body);
    fireEvent.blur(box());
    expect(searchRoot()).toHaveAttribute('data-expanded');
    fireEvent.mouseUp(document.body);
    expect(searchRoot()).not.toHaveAttribute('data-expanded');
  });

  it('renders a field with alwaysExpanded, autofocused unless inputProps says not', () => {
    const view = renderNucleon(
      <SearchInput {...baseProps({ alwaysExpanded: true })} />,
    );
    expect(searchRoot()).toHaveAttribute('data-variant', 'field');
    expect(searchRoot()).toHaveStyle({ width: '100%' });
    expect(screen.queryByTestId('btn')).toBeNull();
    expect(box()).toHaveFocus();
    view.unmount();
    renderNucleon(
      <SearchInput
        {...baseProps({
          alwaysExpanded: true,
          inputProps: { autoFocus: false },
        })}
      />,
    );
    expect(box()).not.toHaveFocus();
  });

  it('passes Enter to onKeyDown and onPressEnter; inputProps.onKeyDown wins', () => {
    const onKeyDown = vi.fn();
    const onPressEnter = vi.fn();
    const view = renderNucleon(
      <SearchInput
        {...baseProps({
          alwaysExpanded: true,
          onKeyDown,
          inputProps: { onPressEnter },
        })}
      />,
    );
    fireEvent.keyDown(box(), { key: 'Enter' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onPressEnter).toHaveBeenCalledTimes(1);
    const inputOnKeyDown = vi.fn();
    view.rerender(
      <SearchInput
        {...baseProps({
          alwaysExpanded: true,
          onKeyDown,
          inputProps: { onKeyDown: inputOnKeyDown },
        })}
      />,
    );
    fireEvent.keyDown(box(), { key: 'a' });
    expect(inputOnKeyDown).toHaveBeenCalledTimes(1);
    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });

  it('calls onClick for a click in the box, not on its buttons', () => {
    const onClick = vi.fn();
    renderNucleon(<SearchInput {...baseProps({ value: 'ab', onClick })} />);
    fireEvent.click(box());
    expect(onClick).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId('clear'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('focuses and toggles on the trigger flips', () => {
    const props = baseProps({ focusTrigger: false, toggleTrigger: false });
    const view = renderNucleon(<SearchInput {...props} />);
    view.rerender(<SearchInput {...props} toggleTrigger />);
    expect(searchRoot()).toHaveAttribute('data-expanded');
    act(() => {
      (document.activeElement as HTMLElement | null)?.blur();
    });
    view.rerender(<SearchInput {...props} toggleTrigger focusTrigger />);
    expect(box()).toHaveFocus();
  });

  it('moves the caret to the end with moveCursorToEnd', () => {
    renderNucleon(
      <SearchInput
        {...baseProps({
          value: 'abc',
          moveCursorToEnd: true,
          inputProps: { autoFocus: false },
        })}
      />,
    );
    expect((box() as HTMLInputElement).selectionStart).toBe(3);
  });

  it('adds inputProps.className and the labels to the box', () => {
    renderNucleon(
      <SearchInput
        {...baseProps({
          value: 'ab',
          inputProps: { className: 'caller-input', 'aria-describedby': 'h' },
        })}
      />,
    );
    expect(box()).toHaveClass('ds-search-input', 'caller-input');
    expect(box()).toHaveAttribute('aria-describedby', 'h');
  });

  it('disables the box with disabled', () => {
    renderNucleon(<SearchInput {...baseProps({ disabled: true })} />);
    expect(screen.getByTestId('btn')).toBeDisabled();
  });

  it('warns once for the props it drops', () => {
    renderNucleon(
      <SearchInput
        {...baseProps({
          alwaysHighlight: true,
          disableInput: true,
          inputProps: { name: 'q', style: { color: 'red' } },
        })}
      />,
    );
    const props = vi
      .mocked(designCompatWarning)
      .mock.calls.map(([, prop]) => prop);
    expect(props).toEqual(
      expect.arrayContaining(['inputProps', 'alwaysHighlight', 'disableInput']),
    );
    expect(vi.mocked(designCompatWarning)).toHaveBeenCalledWith(
      'SearchInput',
      'inputProps',
      expect.stringContaining('name, style.color'),
    );
    expect(screen.getByTestId('btn')).toBeDisabled();
  });

  it('wraps the search in the caller tooltip', () => {
    renderNucleon(
      <SearchInput
        {...baseProps({
          alwaysExpanded: true,
          searchTooltipProps: { title: 'Search tip' },
        })}
      />,
    );
    expect(searchRoot()).toHaveAttribute('data-base-ui-tooltip-trigger');
  });
});

describe('SearchInput legacy fallback (filterLabel)', () => {
  it('renders the legacy input in a legacy scope, the label icon in the outer design', () => {
    renderNucleon(
      <SearchInput
        {...baseProps({
          value: 'ab',
          textLookupKey: 'text',
          filterLabel: { text: 'City', icon: <Button>Pin</Button> },
        })}
      />,
    );
    expect(document.querySelector('.search-input-wrapper')).not.toBeNull();
    expect(searchRoot()).toBeNull();
    expect(screen.getByText('City')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pin' })).toHaveAttribute(
      'data-slot',
      'button',
    );
    expect(screen.getByTestId('btn')).not.toHaveAttribute('data-slot');
  });
});

const searchProps = (
  overrides: Partial<SearchProps<object, object, object>> = {},
): SearchProps<object, object, object> => ({
  clearTooltip: CLEAR,
  dropdownMaxHeight: 400,
  onClear: vi.fn(),
  onParameterValueChange: vi.fn(),
  onValueChange: vi.fn(),
  parameters: [{ text: 'City' }],
  parametersDisplayProps: {
    title: 'Parameters',
    rowHeight: 32,
    itemRender: (item: { text: string }) => <Button>{item.text}</Button>,
  },
  parameterValue: '',
  placeholder: PLACEHOLDER,
  recent: [{ text: 'Chicago' }],
  recentDisplayProps: {
    title: 'Recent',
    rowHeight: 32,
    itemRender: (item: { text: string }) => (
      <Button style={{ marginLeft: 3 }}>{item.text}</Button>
    ),
  },
  textLookupConfig: {
    parameters: 'text' as never,
    recent: 'text' as never,
    suggestions: 'text' as never,
  },
  value: '',
  searchWidth: 300,
  ...overrides,
});

describe('Search legacy fallback', () => {
  it('renders the legacy search in a legacy scope, the caller rows in the outer design', () => {
    const props = searchProps({ divider: <Button>Divider</Button> });
    renderNucleon(<Search {...props} />);
    expect(document.querySelector('.SearchWrapper')).not.toBeNull();
    expect(searchRoot()).toBeNull();
    fireEvent.click(screen.getByTestId('btn'));
    const recentRow = screen.getByRole('button', { name: 'Chicago' });
    expect(recentRow).toHaveAttribute('data-slot', 'button');
    expect(recentRow).toHaveClass('ds-search-item');
    expect(screen.getByRole('button', { name: 'Divider' })).toHaveAttribute(
      'data-slot',
      'button',
    );
    fireEvent.click(recentRow);
    expect(props.onValueChange).toHaveBeenCalledWith('Chicago');
  });

  it('keeps the row style the caller set, merged with the list position', () => {
    renderNucleon(<Search {...searchProps()} />);
    fireEvent.click(screen.getByTestId('btn'));
    expect(screen.getByRole('button', { name: 'Chicago' })).toHaveStyle({
      marginLeft: '3px',
      position: 'absolute',
    });
  });
});

describe('NucleonSearchHeader', () => {
  it('renders a GroupLabel with the header text and the info icon', () => {
    renderNucleon(<SearchHeader headerText="Recent" tooltip="Last searches" />);
    const label = screen.getByText('Recent');
    expect(label.closest('[data-slot="group-label"]')).not.toBeNull();
    expect(label.closest('.ds-search-header')).not.toBeNull();
    expect(document.querySelector('[data-glyph], svg')).not.toBeNull();
  });

  it('renders no icon without a tooltip', () => {
    renderNucleon(<SearchHeader headerText="Recent" />);
    expect(document.querySelector('svg')).toBeNull();
  });
});

describe('NucleonSearchButton', () => {
  it('renders a Nucleon ghost button with the legacy hooks', () => {
    const onClick = vi.fn();
    renderNucleon(
      <SearchButton inputOpen hidden={false} clickable onClick={onClick} />,
    );
    const button = screen.getByTestId('btn');
    expect(button).toHaveAttribute('data-slot', 'button');
    expect(button).toHaveClass('btn-search-open');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders nothing when hidden, and no click when not clickable', () => {
    const onClick = vi.fn();
    const view = renderNucleon(
      <SearchButton inputOpen={false} hidden onClick={onClick} />,
    );
    expect(screen.queryByTestId('btn')).toBeNull();
    view.rerender(
      <SearchButton inputOpen={false} hidden={false} onClick={onClick} />,
    );
    fireEvent.click(screen.getByTestId('btn'));
    expect(onClick).not.toHaveBeenCalled();
  });
});
