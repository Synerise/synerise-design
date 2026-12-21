import type { CodeLabels, CodeProps } from '@synerise/nucleon/Code';

import { DEFAULT_LANGUAGES } from '../CodeSnippet.constants';
import {
  type CodeSnippetProps,
  CodeSnippetType,
  FontSize,
} from '../CodeSnippet.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** One decision the adapter took about a prop it was given. */
export type Note = { prop: string; change: Change; message: string };

/** The legacy props that decide what the snippet renders. */
export type LegacySnippet = Omit<CodeSnippetProps, 'className' | 'style'>;

export type MappedSnippet =
  /** The inline type (the default): Nucleon InlineCode. */
  | { kind: 'inline'; code: string; notes: Note[] }
  /** Single and multi-line: Nucleon Code, as a line or a block. */
  | { kind: 'code'; codeProps: CodeProps; notes: Note[] };

/** The words the legacy snippet said by default, kept over Nucleon's own. */
export const DEFAULT_LABELS = {
  copy: 'Copy',
  copied: 'Copied!',
  showMore: 'Show more',
  showLess: 'Show less',
} as const satisfies Partial<CodeLabels>;

const toCode = (children: unknown): string =>
  typeof children === 'string' ? children : String(children ?? '');

const countLines = (code: string) => code.split('\n').length;

export const mapCodeSnippet = ({
  type = CodeSnippetType.INLINE,
  children,
  fontSize,
  colorSyntax = false,
  languages,
  rows = 6,
  expanded = false,
  wrap = false,
  hideExpandButton = false,
  hideCopyButton = false,
  overscrollBehavior,
  tooltipTitleHover = DEFAULT_LABELS.copy,
  tooltipTitleClick = DEFAULT_LABELS.copied,
  labelBeforeExpanded = DEFAULT_LABELS.showMore,
  labelAfterExpanded = DEFAULT_LABELS.showLess,
  customTriggerComponent,
  onCopy,
  onExpand,
}: LegacySnippet): MappedSnippet => {
  const code = toCode(children);
  const notes: Note[] = [];

  const isLine = type === CodeSnippetType.SINGLE_LINE;
  if (!isLine && type !== CodeSnippetType.MULTI_LINE) {
    // The legacy inline type took only the code and a class name.
    return { kind: 'inline', code, notes };
  }

  const hasCopy = isLine || !hideCopyButton;
  if (fontSize !== undefined && fontSize !== FontSize.SMALL) {
    notes.push({
      prop: 'fontSize',
      change: 'dropped',
      message: 'Nucleon code has one size (13/20 px).',
    });
  }
  if (customTriggerComponent && hasCopy) {
    notes.push({
      prop: 'customTriggerComponent',
      change: 'dropped',
      message: "The copy keeps Nucleon's own button.",
    });
  }

  const copyProps: Partial<CodeProps> = {
    hasCopy,
    ...(onCopy && { onCopy: () => onCopy() }),
  };
  if (isLine) {
    return {
      kind: 'code',
      codeProps: {
        variant: 'line',
        value: code,
        labels: { copy: tooltipTitleHover, copied: tooltipTitleClick },
        ...copyProps,
      },
      notes,
    };
  }

  const lineCount = countLines(code);
  if (hideExpandButton && lineCount > rows + 1) {
    notes.push({
      prop: 'hideExpandButton',
      change: 'changed',
      message:
        'A Nucleon block does not scroll inside its rows: it shows every line instead.',
    });
  }
  if (overscrollBehavior === 'contain' || overscrollBehavior === 'none') {
    notes.push({
      prop: 'overscrollBehavior',
      change: 'dropped',
      message: 'A Nucleon block has no inner vertical scroll to contain.',
    });
  }
  if (colorSyntax && languages && languages.length > 1) {
    notes.push({
      prop: 'languages',
      change: 'changed',
      message: `Nucleon colours one language: ${languages[0]}.`,
    });
  }
  const syntax = colorSyntax ? (languages ?? DEFAULT_LANGUAGES)[0] : undefined;

  return {
    kind: 'code',
    codeProps: {
      variant: 'block',
      value: code,
      rows: hideExpandButton ? Math.max(rows, lineCount) : rows,
      isDefaultExpanded: expanded,
      isWrapped: wrap,
      labels: {
        copy: tooltipTitleHover,
        copied: tooltipTitleClick,
        showMore: labelBeforeExpanded,
        showLess: labelAfterExpanded,
      },
      ...(syntax && { syntax }),
      ...(onExpand && { onExpandedChange: () => onExpand() }),
      ...copyProps,
    },
    notes,
  };
};

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'type INLINE (default)',
    now: 'InlineCode',
    change: 'changed',
    note: 'Muted fill, relative size and wrapping instead of pink 12 px.',
  },
  {
    was: 'type SINGLE_LINE',
    now: 'Code variant="line"',
    change: 'renamed',
    note: 'The code sits in a read-only input.',
  },
  {
    was: 'type MULTI_LINE',
    now: 'Code variant="block"',
    change: 'renamed',
    note: '',
  },
  {
    was: 'children',
    now: 'value (InlineCode: children)',
    change: 'renamed',
    note: '',
  },
  {
    was: 'fontSize',
    now: '—',
    change: 'dropped',
    note: 'One size, 13/20 px; MEDIUM warns.',
  },
  {
    was: 'colorSyntax + languages',
    now: 'syntax = the first language',
    change: 'changed',
    note: "Monaco's colorizer, loaded lazily; several languages warn.",
  },
  {
    was: 'rows',
    now: 'rows',
    change: 'changed',
    note: 'A collapsed block shows rows lines (legacy: rows + 1).',
  },
  { was: 'expanded', now: 'isDefaultExpanded', change: 'renamed', note: '' },
  { was: 'wrap', now: 'isWrapped', change: 'renamed', note: '' },
  {
    was: 'hideExpandButton',
    now: 'rows = the line count',
    change: 'changed',
    note: 'Every line shows, no Show more; warns when the legacy block scrolled.',
  },
  {
    was: 'hideCopyButton (multi-line)',
    now: 'hasCopy={false}',
    change: 'renamed',
    note: 'A line always copies, as before.',
  },
  {
    was: 'tooltipTitleHover / tooltipTitleClick',
    now: 'labels.copy / labels.copied',
    change: 'renamed',
    note: '',
  },
  {
    was: 'labelBeforeExpanded / labelAfterExpanded',
    now: 'labels.showMore / labels.showLess',
    change: 'renamed',
    note: '',
  },
  { was: 'onCopy', now: 'onCopy', change: 'same', note: '' },
  { was: 'onExpand', now: 'onExpandedChange', change: 'renamed', note: '' },
  {
    was: 'customTriggerComponent',
    now: '—',
    change: 'dropped',
    note: "Nucleon's copy button stays.",
  },
  {
    was: 'overscrollBehavior',
    now: '—',
    change: 'dropped',
    note: "'auto' is Nucleon's own; 'contain' / 'none' warn.",
  },
  {
    was: 'className, style, data-* / aria-*',
    now: 'the root',
    change: 'changed',
    note: 'style reaches the root (legacy ignored it); the root takes a ref.',
  },
];
