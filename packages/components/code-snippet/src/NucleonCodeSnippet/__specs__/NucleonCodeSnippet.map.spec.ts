import { CodeSnippetType, FontSize } from '../../CodeSnippet.types';
import { MAPPING, mapCodeSnippet } from '../NucleonCodeSnippet.map';

const LINES = 'a\nb\nc\nd\ne\nf\ng\nh\ni\nj';
const block = { type: CodeSnippetType.MULTI_LINE, children: LINES };

describe('mapCodeSnippet', () => {
  it('maps the inline type (and an unknown one) to InlineCode, with no notes', () => {
    expect(
      mapCodeSnippet({ children: 'x', fontSize: FontSize.MEDIUM }),
    ).toEqual({ kind: 'inline', code: 'x', notes: [] });
    expect(
      mapCodeSnippet({ type: 'other' as CodeSnippetType, children: 'x' }).kind,
    ).toBe('inline');
  });

  it('maps a single line to a line that always copies', () => {
    expect(
      mapCodeSnippet({
        type: CodeSnippetType.SINGLE_LINE,
        children: 'npm i',
        hideCopyButton: true,
        tooltipTitleHover: 'Kopiuj',
      }),
    ).toEqual({
      kind: 'code',
      codeProps: {
        variant: 'line',
        value: 'npm i',
        hasCopy: true,
        labels: { copy: 'Kopiuj', copied: 'Copied!' },
      },
      notes: [],
    });
  });

  it('maps a block, keeping the legacy default words', () => {
    expect(mapCodeSnippet(block)).toEqual({
      kind: 'code',
      codeProps: {
        variant: 'block',
        value: LINES,
        rows: 6,
        isDefaultExpanded: false,
        isWrapped: false,
        hasCopy: true,
        labels: {
          copy: 'Copy',
          copied: 'Copied!',
          showMore: 'Show more',
          showLess: 'Show less',
        },
      },
      notes: [],
    });
  });

  it('renames rows, expanded, wrap, the labels and hideCopyButton', () => {
    const mapped = mapCodeSnippet({
      ...block,
      rows: 4,
      expanded: true,
      wrap: true,
      hideCopyButton: true,
      labelBeforeExpanded: 'More',
      labelAfterExpanded: 'Less',
    });

    expect(mapped.kind === 'code' && mapped.codeProps).toMatchObject({
      rows: 4,
      isDefaultExpanded: true,
      isWrapped: true,
      hasCopy: false,
      labels: { showMore: 'More', showLess: 'Less' },
    });
  });

  it.each([
    ['the first given language', ['bash', 'json'], 'bash'],
    ['javascript when no language is given', undefined, 'javascript'],
  ] as const)('colours as %s', (_, languages, syntax) => {
    const mapped = mapCodeSnippet({
      ...block,
      colorSyntax: true,
      languages: languages && [...languages],
    });

    expect(mapped.kind === 'code' && mapped.codeProps.syntax).toBe(syntax);
  });

  it('colours nothing without colorSyntax', () => {
    const mapped = mapCodeSnippet({ ...block, languages: ['json'] });

    expect(mapped.kind === 'code' && 'syntax' in mapped.codeProps).toBe(false);
  });

  it('shows every line for hideExpandButton', () => {
    const mapped = mapCodeSnippet({ ...block, hideExpandButton: true });

    expect(mapped.kind === 'code' && mapped.codeProps.rows).toBe(10);
  });

  it('calls onCopy and onExpand without arguments', () => {
    const onCopy = vi.fn();
    const onExpand = vi.fn();
    const mapped = mapCodeSnippet({ ...block, onCopy, onExpand });
    if (mapped.kind !== 'code') {
      throw new Error('expected a block');
    }
    mapped.codeProps.onCopy?.(LINES);
    mapped.codeProps.onExpandedChange?.(true);

    expect(onCopy).toHaveBeenCalledWith();
    expect(onExpand).toHaveBeenCalledWith();
  });

  it.each([
    ['fontSize MEDIUM', { fontSize: FontSize.MEDIUM }, 'fontSize', 'dropped'],
    [
      'a custom copy trigger',
      { customTriggerComponent: 'icon' },
      'customTriggerComponent',
      'dropped',
    ],
    [
      'overscrollBehavior contain',
      { overscrollBehavior: 'contain' },
      'overscrollBehavior',
      'dropped',
    ],
    [
      'hideExpandButton past rows + 1 lines',
      { hideExpandButton: true, expanded: true },
      'hideExpandButton',
      'changed',
    ],
    [
      'several languages',
      { colorSyntax: true, languages: ['json', 'xml'] },
      'languages',
      'changed',
    ],
  ] as const)('notes %s', (_, props, prop, change) => {
    expect(mapCodeSnippet({ ...block, ...props }).notes).toEqual([
      expect.objectContaining({ prop, change }),
    ]);
  });

  it.each([
    ['fontSize SMALL', { fontSize: FontSize.SMALL }],
    ['overscrollBehavior auto', { overscrollBehavior: 'auto' }],
    ['hideExpandButton within rows + 1 lines', { hideExpandButton: true, rows: 9 }],
    [
      'a custom trigger with the copy hidden',
      { customTriggerComponent: 'icon', hideCopyButton: true },
    ],
  ] as const)('notes nothing for %s', (_, props) => {
    expect(mapCodeSnippet({ ...block, ...props }).notes).toEqual([]);
  });

  it('lists every legacy prop in MAPPING', () => {
    const rows = MAPPING.map((row) => row.was).join(' ');
    for (const prop of [
      'INLINE',
      'SINGLE_LINE',
      'MULTI_LINE',
      'children',
      'fontSize',
      'colorSyntax',
      'languages',
      'rows',
      'expanded',
      'wrap',
      'hideExpandButton',
      'hideCopyButton',
      'tooltipTitleHover',
      'tooltipTitleClick',
      'labelBeforeExpanded',
      'labelAfterExpanded',
      'onCopy',
      'onExpand',
      'customTriggerComponent',
      'overscrollBehavior',
      'className',
      'style',
    ]) {
      expect(rows).toContain(prop);
    }
  });
});
