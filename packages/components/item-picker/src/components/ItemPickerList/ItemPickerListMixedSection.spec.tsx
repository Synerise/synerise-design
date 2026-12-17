import React, { createRef } from 'react';

import { renderWithProvider } from '@synerise/ds-core/testing';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type {
  ItemLoaderConfig,
  ItemPickerListProps,
  LoaderProps,
} from '../ItemPickerNew/ItemPickerNew.types';
import type { Action } from '../ItemPickerNew/types/actions.types';
import type {
  BaseSectionType,
  BaseSectionTypeWithFolders,
} from '../ItemPickerNew/types/baseItemSectionType.types';
import type {
  LevelEntry,
  LoadLevelParams,
  MixedLoaderConfig,
} from '../ItemPickerNew/types/mixedLoader.types';
import { ItemPickerList } from './ItemPickerList';
import type { ItemPickerListAPI } from './ItemPickerList.types';

type Item = { id: string; text: string; sectionId?: string };
type Node = {
  id: string;
  parentId: string | null;
  kind: 'folder' | 'item';
  text: string;
};

const NODES: Node[] = [
  { id: 'reports', parentId: null, kind: 'folder', text: 'Reports' },
  { id: 'year', parentId: 'reports', kind: 'folder', text: 'Year 2024' },
  { id: 'q1', parentId: 'year', kind: 'item', text: 'Q1 summary' },
  { id: 'annual', parentId: 'reports', kind: 'item', text: 'Annual report' },
  { id: 'archive', parentId: null, kind: 'folder', text: 'Archive' },
  { id: 'readme', parentId: null, kind: 'item', text: 'Readme' },
  { id: 'budget', parentId: null, kind: 'item', text: 'Budget' },
];

const isInside = (node: Node, folderId: string): boolean => {
  const parent = NODES.find((candidate) => candidate.id === node.parentId);
  if (!parent) {
    return false;
  }
  return parent.id === folderId || isInside(parent, folderId);
};

const pathOf = (folderId: string | null) => {
  const steps = [];
  let current = NODES.find((node) => node.id === folderId);
  while (current) {
    steps.unshift({ id: current.id, text: current.text });
    const parentId = current.parentId;
    current = NODES.find((node) => node.id === parentId);
  }
  return steps;
};

const toEntry = (node: Node): LevelEntry<Item> =>
  node.kind === 'folder'
    ? {
        type: 'folder',
        folder: { id: node.id, text: node.text },
        location: `Where: ${node.parentId ?? 'top'}`,
      }
    : {
        type: 'item',
        item: { id: node.id, text: node.text },
        location: `Where: ${node.parentId ?? 'top'}`,
      };

const loadLevel = vi.fn(
  async ({ folderId, searchQuery, page, limit }: LoadLevelParams) => {
    const needle = searchQuery.toLowerCase();
    const inScope = needle
      ? NODES.filter(
          (node) => folderId === null || isInside(node, folderId),
        ).filter((node) => node.text.toLowerCase().includes(needle))
      : NODES.filter((node) => node.parentId === folderId);
    const ordered = [
      ...inScope.filter((node) => node.kind === 'folder'),
      ...inScope.filter((node) => node.kind === 'item'),
    ];
    return {
      entries: ordered.slice(page * limit, (page + 1) * limit).map(toEntry),
      path: pathOf(folderId),
    };
  },
);

const SHARED: BaseSectionType = {
  id: 'shared',
  text: 'Shared',
  mixedLoader: { loadLevel },
};

const SECTIONS: BaseSectionTypeWithFolders<BaseSectionType>[] = [
  {
    id: 'documents',
    text: 'Documents',
    folders: [
      {
        id: 'files',
        text: 'Files',
        folders: [{ id: 'templates', text: 'Templates' }, SHARED],
      },
      { id: 'notes', text: 'Notes' },
    ],
  },
];

const PLAIN_ITEMS: Item[] = [
  { id: 't-1', text: 'Template one', sectionId: 'templates' },
  { id: 't-2', text: 'Template two', sectionId: 'templates' },
  { id: 't-3', text: 'Template three', sectionId: 'templates' },
  { id: 'n-1', text: 'Note one', sectionId: 'notes' },
];

const loadItems = vi.fn(
  async ({ sectionId, searchQuery, page, limit }: LoaderProps) => {
    const matching = PLAIN_ITEMS.filter(
      (item) =>
        item.sectionId === sectionId &&
        item.text.toLowerCase().includes((searchQuery ?? '').toLowerCase()),
    );
    return {
      items: matching.slice(page * limit, (page + 1) * limit),
      total: matching.length,
    };
  },
);

const ITEMS: ItemLoaderConfig<Item> = { loadItems, limitPerSection: 2 };

const ACTIONS: Action[] = [
  {
    id: 'search-in',
    actionType: 'searchIn',
    text: 'Search in catalog',
    loadItemsSectionId: 'catalogs',
    renderSearchInValueText: (item) => item.text,
  },
];

const RECENTS: Item[] = [{ id: 'recent-1', text: 'Recent file' }];

const SEARCH_PLACEHOLDER = 'SEARCH';

const renderList = (
  props: Partial<ItemPickerListProps<Item, BaseSectionType>> = {},
) => {
  const onItemSelect = vi.fn();
  const onSectionChange = vi.fn();
  const onLoadedData = vi.fn();
  const ref = createRef<ItemPickerListAPI>();
  renderWithProvider(
    <ItemPickerList<Item, BaseSectionType>
      ref={ref}
      items={ITEMS}
      sections={SECTIONS}
      onItemSelect={onItemSelect}
      onSectionChange={onSectionChange}
      onLoadedData={onLoadedData}
      texts={{
        basicSearchPlaceholder: SEARCH_PLACEHOLDER,
        searchPlaceholder: SEARCH_PLACEHOLDER,
      }}
      {...props}
    />,
  );
  return { onItemSelect, onSectionChange, onLoadedData, ref };
};

const click = async (text: string) => {
  fireEvent.click(await screen.findByText(text));
};

const backLabel = () => screen.queryByTestId('dropdown-back-action-label');

const goBack = () =>
  fireEvent.click(screen.getByTestId('dropdown-back-action-arrow'));

const ROW_SELECTOR = '.ds-item-picker-dropdown';

const rowOf = (text: string) =>
  screen.getByText(text).closest<HTMLElement>(ROW_SELECTOR);

/** A row by its whole text: search highlighting splits a row's text into several nodes. */
const findRow = (text: string) =>
  waitFor(() => {
    const row = Array.from(
      document.querySelectorAll<HTMLElement>(ROW_SELECTOR),
    ).find((candidate) => candidate.textContent === text);
    expect(row).toBeDefined();
    return row as HTMLElement;
  });

const SHARED_SECTION = expect.objectContaining({ id: 'shared' });

const openFilesFolder = async () => {
  await click('Files');
  await screen.findByText('Template one');
  await screen.findByText('Reports');
};

const enterShared = async () => {
  await openFilesFolder();
  const showMoreRows = screen.getAllByText('Show more');
  fireEvent.click(showMoreRows[showMoreRows.length - 1]);
  await screen.findByText('Budget');
};

describe('ItemPickerList with a mixed section', () => {
  beforeEach(() => {
    Element.prototype.scrollTo = vi.fn();
    loadLevel.mockClear();
    loadItems.mockClear();
  });

  it('puts a chevron on section folder rows, not on headings', async () => {
    renderList();
    await screen.findByText('Files');

    expect(
      rowOf('Files')?.querySelector('[data-testid="ds-icon-angle-right-s"]'),
    ).not.toBeNull();
    expect(
      rowOf('Notes')?.querySelector('[data-testid="ds-icon-angle-right-s"]'),
    ).not.toBeNull();
    expect(
      screen
        .getByText('Documents')
        .closest('[style*="absolute"]')
        ?.querySelector('[data-testid="ds-icon-angle-right-s"]'),
    ).toBeNull();
  });

  it('previews the section top in its parent folder: folders first, up to the limit', async () => {
    renderList();
    await openFilesFolder();

    expect(loadLevel).toHaveBeenCalledWith(
      expect.objectContaining({
        sectionId: 'shared',
        folderId: null,
        searchQuery: '',
        page: 0,
        limit: 3,
      }),
    );
    expect(screen.getByText('Shared')).toBeInTheDocument();
    expect(screen.getByText('Reports')).toBeInTheDocument();
    expect(screen.getByText('Archive')).toBeInTheDocument();
    expect(screen.queryByText('Readme')).not.toBeInTheDocument();
    expect(
      rowOf('Reports')?.querySelector('[data-testid="ds-icon-angle-right-s"]'),
    ).not.toBeNull();
  });

  it('enters the section at its top from "Show more results", with a " / " header', async () => {
    const { onSectionChange, onLoadedData } = renderList();
    await enterShared();

    expect(backLabel()).toHaveTextContent(/^Files \/ Shared$/);
    expect(onSectionChange).toHaveBeenLastCalledWith(SHARED_SECTION);
    expect(loadLevel).toHaveBeenLastCalledWith(
      expect.objectContaining({
        sectionId: 'shared',
        folderId: null,
        page: 0,
        limit: 30,
      }),
    );
    expect(onLoadedData).toHaveBeenLastCalledWith({
      sectionId: 'shared',
      meta: undefined,
      renderMode: 'LIST_MIXED',
    });
  });

  it('opens folders inside the section and goes back one level at a time, then to the parent', async () => {
    const { onSectionChange } = renderList();
    await enterShared();
    const sectionChanges = onSectionChange.mock.calls.length;

    await click('Reports');
    await screen.findByText('Annual report');
    await click('Year 2024');
    await screen.findByText('Q1 summary');
    expect(backLabel()).toHaveTextContent(
      /^Files \/ Shared \/ Reports \/ Year 2024$/,
    );
    expect(screen.getByPlaceholderText('Search in this folder')).toBeInTheDocument();
    expect(onSectionChange).toHaveBeenCalledTimes(sectionChanges);

    goBack();
    expect(await screen.findByText('Annual report')).toBeInTheDocument();
    expect(backLabel()).toHaveTextContent(/^Files \/ Shared \/ Reports$/);

    goBack();
    expect(await screen.findByText('Budget')).toBeInTheDocument();
    expect(backLabel()).toHaveTextContent(/^Files \/ Shared$/);

    goBack();
    expect(await screen.findByText('Template one')).toBeInTheDocument();
    expect(backLabel()).toHaveTextContent(/^Files$/);
    expect(onSectionChange).toHaveBeenCalledTimes(sectionChanges);
  });

  it('opens a preview folder inside the section in one step, and back returns to the parent', async () => {
    const { onSectionChange } = renderList();
    await openFilesFolder();

    await click('Reports');
    await screen.findByText('Annual report');
    expect(backLabel()).toHaveTextContent(/^Files \/ Shared \/ Reports$/);
    expect(onSectionChange).toHaveBeenLastCalledWith(SHARED_SECTION);
    expect(loadLevel).toHaveBeenLastCalledWith(
      expect.objectContaining({ sectionId: 'shared', folderId: 'reports' }),
    );

    await click('Year 2024');
    await screen.findByText('Q1 summary');
    goBack();
    await screen.findByText('Annual report');

    goBack();
    expect(await screen.findByText('Template one')).toBeInTheDocument();
    expect(backLabel()).toHaveTextContent(/^Files$/);
  });

  it('starts at the top every time the section is entered', async () => {
    renderList();
    await enterShared();
    await click('Reports');
    await screen.findByText('Annual report');

    goBack();
    await screen.findByText('Budget');
    goBack();
    await screen.findByText('Template one');
    const showMoreRows = screen.getAllByText('Show more');
    fireEvent.click(showMoreRows[showMoreRows.length - 1]);

    expect(await screen.findByText('Budget')).toBeInTheDocument();
    expect(backLabel()).toHaveTextContent(/^Files \/ Shared$/);
  });

  it('does not navigate on plain ← / → or Backspace inside the section', async () => {
    renderList();
    await enterShared();

    const folderRow = rowOf('Reports');
    act(() => folderRow?.focus());
    fireEvent.keyDown(folderRow as HTMLElement, { key: 'ArrowRight' });
    expect(loadLevel).not.toHaveBeenCalledWith(
      expect.objectContaining({ folderId: 'reports' }),
    );

    await click('Reports');
    await screen.findByText('Annual report');
    const itemRow = rowOf('Annual report');
    act(() => itemRow?.focus());
    fireEvent.keyDown(itemRow as HTMLElement, { key: 'ArrowLeft' });
    fireEvent.keyDown(screen.getByPlaceholderText('Search in this folder'), {
      key: 'Backspace',
    });

    await waitFor(() =>
      expect(backLabel()).toHaveTextContent(/^Files \/ Shared \/ Reports$/),
    );
    expect(screen.getByText('Annual report')).toBeInTheDocument();
  });

  it('passes the mixed section to onItemSelect, inside the section and in the preview', async () => {
    const { onItemSelect } = renderList();
    await openFilesFolder();
    await click('Reports');
    await click('Annual report');

    expect(onItemSelect).toHaveBeenLastCalledWith(
      { id: 'annual', text: 'Annual report' },
      SHARED,
    );
  });

  it('searches the current level and below, flat under "Results"; a folder hit clears the query', async () => {
    renderList();
    await enterShared();

    await userEvent.type(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), 'r');
    expect(await screen.findByText('Results')).toBeInTheDocument();
    await waitFor(() =>
      expect(loadLevel).toHaveBeenLastCalledWith(
        expect.objectContaining({
          sectionId: 'shared',
          folderId: null,
          searchQuery: 'r',
        }),
      ),
    );
    fireEvent.click(await findRow('Year 2024'));
    expect(await screen.findByText('Q1 summary')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search in this folder')).toHaveValue('');
  });

  it('adds a group of whole-subtree hits to a search from the root', async () => {
    renderList();
    await screen.findByText('Files');

    await userEvent.type(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), 'q1');

    await waitFor(() =>
      expect(loadLevel).toHaveBeenCalledWith(
        expect.objectContaining({
          sectionId: 'shared',
          folderId: null,
          searchQuery: 'q1',
          limit: 3,
        }),
      ),
    );
    expect(await screen.findByText('Files - Shared')).toBeInTheDocument();
    expect(await findRow('Q1 summary')).toBeInTheDocument();
    expect(screen.queryByText('Where: year')).not.toBeInTheDocument();
  });

  it('opens a folder hit from a root search inside the section, and back brings the search back', async () => {
    const { onSectionChange } = renderList();
    await screen.findByText('Files');
    await userEvent.type(
      screen.getByPlaceholderText(SEARCH_PLACEHOLDER),
      'year',
    );
    await screen.findByText('Files - Shared');

    fireEvent.click(await findRow('Year 2024'));
    expect(await screen.findByText('Q1 summary')).toBeInTheDocument();
    expect(backLabel()).toHaveTextContent(
      /^Files \/ Shared \/ Reports \/ Year 2024$/,
    );
    expect(onSectionChange).toHaveBeenLastCalledWith(SHARED_SECTION);
    expect(screen.getByPlaceholderText('Search in this folder')).toHaveValue('');

    goBack();
    expect(await screen.findByText('Files - Shared')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(SEARCH_PLACEHOLDER)).toHaveValue('year');
    expect(backLabel()).toBeNull();
  });

  it('hides Search in only inside the mixed section', async () => {
    renderList({ actions: ACTIONS });
    await screen.findByText('Files');
    await userEvent.type(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), '/');
    expect(await screen.findByText('Search in catalog')).toBeInTheDocument();
    await userEvent.clear(screen.getByPlaceholderText(SEARCH_PLACEHOLDER));
    await openFilesFolder();
    await click('Reports');
    await screen.findByText('Annual report');

    await userEvent.type(
      screen.getByPlaceholderText('Search in this folder'),
      '/',
    );
    await screen.findByText('No actions available');
    expect(screen.queryByText('Search in catalog')).not.toBeInTheDocument();
  });

  it('shows Recent only at the picker root', async () => {
    renderList({ recents: RECENTS });
    expect(await screen.findByText('Recent file')).toBeInTheDocument();

    await enterShared();
    expect(screen.queryByText('Recent file')).not.toBeInTheDocument();
  });

  it('shows the empty-folder state and the section text for a search without hits, never "Search all folders"', async () => {
    renderList({
      sections: [
        {
          ...SECTIONS[0],
          folders: [
            {
              id: 'files',
              text: 'Files',
              folders: [
                { id: 'templates', text: 'Templates' },
                {
                  ...SHARED,
                  texts: { noResultsInSection: 'Nothing in shared files' },
                },
              ],
            },
          ],
        },
      ],
    });
    await openFilesFolder();
    await click('Archive');
    expect(await screen.findByText('This folder is empty')).toBeInTheDocument();

    await userEvent.type(
      screen.getByPlaceholderText('Search in this folder'),
      'zzz',
    );
    expect(
      await screen.findByText('Nothing in shared files'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Search all folders')).not.toBeInTheDocument();
  });

  it('drops "Search all folders" from plain sections of a picker with a mixed section', async () => {
    renderList();
    await openFilesFolder();
    const showMoreRows = screen.getAllByText('Show more');
    fireEvent.click(showMoreRows[0]);
    await screen.findByText('Template two');

    await userEvent.type(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), 'zzz');

    expect(
      await screen.findByText(/Please check your phrase/),
    ).toBeInTheDocument();
    expect(screen.queryByText('Search all folders')).not.toBeInTheDocument();
  });

  it('keeps the section on the ref at every level, and reloads the current folder', async () => {
    const { ref } = renderList();
    await openFilesFolder();
    await click('Reports');
    await screen.findByText('Annual report');

    expect(ref.current?.currentSection).toMatchObject({ id: 'shared' });
    expect(ref.current?.activeSectionId).toBe('shared');

    loadLevel.mockClear();
    act(() => ref.current?.reloadActiveSection());
    await waitFor(() =>
      expect(loadLevel).toHaveBeenCalledWith(
        expect.objectContaining({ sectionId: 'shared', folderId: 'reports' }),
      ),
    );
  });

  it('uses the section row size inside it and the root row size outside', async () => {
    const largeShared: BaseSectionType = {
      ...SHARED,
      mixedLoader: { loadLevel, rowSize: 'large' },
    };
    renderList({
      sections: [
        {
          id: 'documents',
          text: 'Documents',
          folders: [
            { id: 'files', text: 'Files', folders: [largeShared] },
          ],
        },
      ],
    });
    await screen.findByText('Files');
    await userEvent.type(screen.getByPlaceholderText(SEARCH_PLACEHOLDER), 'q1');
    await findRow('Q1 summary');
    expect(screen.queryByText('Where: year')).not.toBeInTheDocument();

    await userEvent.clear(screen.getByPlaceholderText(SEARCH_PLACEHOLDER));
    await click('Files');
    await click('Reports');
    expect(
      screen.getAllByTestId('ds-item-picker-skeleton-large-row').length,
    ).toBeGreaterThan(0);
    await screen.findByText('Annual report');

    await userEvent.type(
      screen.getByPlaceholderText('Search in this folder'),
      'q1',
    );
    expect(await screen.findByText('Where: year')).toBeInTheDocument();
  });

  it('loads a mixed section in a picker with a fixed item list', async () => {
    const { onItemSelect } = renderList({ items: PLAIN_ITEMS });
    await openFilesFolder();
    expect(screen.getByText('Template two')).toBeInTheDocument();

    await click('Reports');
    await click('Annual report');
    expect(onItemSelect).toHaveBeenLastCalledWith(
      { id: 'annual', text: 'Annual report' },
      SHARED,
    );
  });
});

describe('a mixed section loader without total', () => {
  beforeEach(() => {
    Element.prototype.scrollTo = vi.fn();
  });

  const pagedLoader = (count: number): MixedLoaderConfig<Item> => ({
    limitPerPage: 5,
    loadLevel: vi.fn(async ({ page, limit }: LoadLevelParams) => ({
      entries: Array.from({ length: count }, (_, index) => ({
        type: 'item' as const,
        item: { id: `i-${index}`, text: `File ${index + 1}` },
      })).slice(page * limit, (page + 1) * limit),
      path: [],
    })),
  });

  const renderPaged = (count: number) => {
    const mixedLoader = pagedLoader(count);
    renderWithProvider(
      <ItemPickerList<Item, BaseSectionType>
        items={[]}
        sections={[
          {
            id: 'group',
            text: 'Group',
            folders: [{ id: 'paged', text: 'Paged', mixedLoader }],
          },
        ]}
        onItemSelect={vi.fn()}
      />,
    );
    return mixedLoader.loadLevel;
  };

  it('treats a short first page as the only one', async () => {
    const load = renderPaged(3);
    await click('Paged');
    await screen.findByText('File 3');

    expect(load).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('All items loaded')).not.toBeInTheDocument();
  });

  it('asks for the next page after a full one, and stops at a short one', async () => {
    const load = renderPaged(7);
    await click('Paged');

    await waitFor(() =>
      expect(load).toHaveBeenCalledWith(
        expect.objectContaining({ sectionId: 'paged', page: 1, limit: 5 }),
      ),
    );
    expect(await screen.findByText('File 7')).toBeInTheDocument();
    expect(load).toHaveBeenCalledTimes(2);
  });
});

describe('a mixed section preview that fails or is still loading', () => {
  const loadLevelImplementation = loadLevel.getMockImplementation();

  beforeEach(() => {
    Element.prototype.scrollTo = vi.fn();
    loadLevel.mockReset();
    loadLevel.mockImplementation(loadLevelImplementation);
    loadItems.mockClear();
  });

  it('keeps the rest of the folder when the preview fails, and the section stays reachable', async () => {
    loadLevel.mockRejectedValueOnce(new Error('preview failed'));
    renderList();
    await click('Files');

    expect(await screen.findByText('Loading error')).toBeInTheDocument();
    expect(screen.getByText('Template one')).toBeInTheDocument();
    expect(screen.getByText('Shared')).toBeInTheDocument();
    expect(screen.queryByText('Items can`t be loaded')).not.toBeInTheDocument();

    const showMoreRows = screen.getAllByText('Show more');
    fireEvent.click(showMoreRows[showMoreRows.length - 1]);
    expect(await screen.findByText('Budget')).toBeInTheDocument();
    expect(backLabel()).toHaveTextContent('Files / Shared');
  });

  it('keeps a fixed list when the preview fails', async () => {
    loadLevel.mockRejectedValueOnce(new Error('preview failed'));
    renderList({ items: PLAIN_ITEMS });
    await click('Files');

    expect(await screen.findByText('Loading error')).toBeInTheDocument();
    expect(screen.getByText('Template one')).toBeInTheDocument();
  });

  it('shows a fixed list at once while the preview loads', async () => {
    let finishPreview: () => void = () => undefined;
    loadLevel.mockImplementationOnce(
      (params) =>
        new Promise((resolve) => {
          finishPreview = () =>
            resolve(
              loadLevelImplementation?.(params) as ReturnType<
                MixedLoaderConfig<Item>['loadLevel']
              >,
            );
        }),
    );
    renderList({ items: PLAIN_ITEMS });
    await click('Files');

    expect(await screen.findByText('Template one')).toBeInTheDocument();
    expect(screen.queryByText('Reports')).not.toBeInTheDocument();

    await act(async () => finishPreview());
    expect(await screen.findByText('Reports')).toBeInTheDocument();
    expect(screen.getByText('Template one')).toBeInTheDocument();
  });
});
