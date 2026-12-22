import '@synerise/nucleon/InlineSelect/styles';

import React, {
  type ForwardedRef,
  forwardRef,
  type ReactElement,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  designCompatWarning,
  LegacyDesignScope,
  withOuterDesign,
} from '@synerise/ds-core';
import type { ListItemProps } from '@synerise/ds-list-item';
import { InlineSelect } from '@synerise/nucleon/InlineSelect';

import type { InlineSelectProps } from '../InlineSelect/InlineSelect.types';
import LegacyInlineSelect from '../InlineSelect/LegacyInlineSelect';
import {
  indexOfText,
  inlineSelectNotes,
  isPlainDataSource,
  OWNER,
  toInputId,
  toNucleonSize,
  toSelectItems,
} from './NucleonInlineEdit.map';
import * as S from './NucleonInlineEdit.styles';

type AddonContent = ListItemProps['prefixel'];

const withOuterAddon = (addon: AddonContent): AddonContent =>
  typeof addon === 'function'
    ? (hovered: boolean) => withOuterDesign(addon(hovered))
    : withOuterDesign(addon);

/** The item's own content keeps the design outside the legacy fallback. */
const withOuterItemContent = <ItemType extends ListItemProps>(
  item: ItemType,
): ItemType => ({
  ...item,
  text: withOuterDesign(item.text),
  description: withOuterDesign(item.description),
  children: withOuterDesign(item.children),
  ...(item.prefixel !== undefined && {
    prefixel: withOuterAddon(item.prefixel),
  }),
  ...(item.suffixel !== undefined && {
    suffixel: withOuterAddon(item.suffixel),
  }),
});

/**
 * Items Nucleon's options cannot show (icons, descriptions, nodes): the legacy select, in the
 * legacy design, with each item's content back in the outer design. It takes no ref.
 */
const LegacyInlineSelectFallback = <ItemType extends ListItemProps>({
  dataSource,
  onValueChange,
  ...props
}: InlineSelectProps<ItemType>) => {
  const scopedDataSource = useMemo(
    () => dataSource.map(withOuterItemContent),
    [dataSource],
  );
  return (
    <LegacyDesignScope>
      <LegacyInlineSelect
        {...props}
        dataSource={scopedDataSource}
        onValueChange={(item) => {
          const index = scopedDataSource.indexOf(item as ItemType);
          onValueChange?.(dataSource[index] ?? (item as ItemType));
        }}
      />
    </LegacyDesignScope>
  );
};

const NucleonInlineSelectField = <ItemType extends ListItemProps>(
  {
    className,
    style,
    expanded,
    dropdownProps,
    dropdownOverlayStyle,
    inputStyle,
    size,
    disabled,
    autoFocus,
    hideIcon,
    error,
    input,
    placeholder,
    dataSource,
    initialValue,
    onValueChange,
    tooltipTitle: _tooltipTitle,
    ...rest
  }: InlineSelectProps<ItemType>,
  ref: ForwardedRef<HTMLDivElement>,
) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [selectedText, setSelectedText] = useState(
    initialValue || placeholder || 'option',
  );
  const { value } = input;

  // Legacy's sync: a set input.value is the text shown.
  useEffect(() => {
    if (value && `${value}` !== selectedText) {
      setSelectedText(`${value}`);
    }
  }, [value, selectedText]);

  for (const note of inlineSelectNotes({
    hideIcon,
    dropdownProps,
    dropdownOverlayStyle,
    inputStyle,
  })) {
    designCompatWarning(OWNER, `InlineSelect ${note.prop}`, note.message);
  }

  // Nucleon's list takes the node itself; it opens only after a click, by when this has run.
  const getPopupContainer = dropdownProps?.getPopupContainer;
  const [container, setContainer] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const trigger = triggerRef.current;
    setContainer(
      getPopupContainer && trigger ? getPopupContainer(trigger) : null,
    );
  }, [getPopupContainer]);
  const items = useMemo(() => toSelectItems(dataSource), [dataSource]);
  const selectedIndex = indexOfText(dataSource, selectedText);

  const handleValueChange = (index: number) => {
    const item = dataSource[index];
    if (!item) {
      return;
    }
    setSelectedText(String(item.text));
    // @ts-expect-error legacy passed the item where ds-list-item's onClick takes ItemData
    item.onClick?.(item);
    onValueChange?.(item);
  };

  return (
    <S.Root
      {...rest}
      ref={ref}
      className={`ds-inline-edit ${className || ''}`.trim()}
      style={style}
    >
      <InlineSelect
        ref={triggerRef}
        id={toInputId(input.name)}
        data-testid="inline-select-autosize-input"
        items={items}
        value={selectedIndex === -1 ? null : selectedIndex}
        onValueChange={handleValueChange}
        placeholder={selectedText || placeholder}
        size={toNucleonSize(size)}
        isDisabled={Boolean(disabled)}
        isInvalid={Boolean(error)}
        {...(input.name && { name: input.name })}
        {...(expanded && { isDefaultOpen: true })}
        {...(autoFocus && { autoFocus })}
        {...(container && { container })}
      />
    </S.Root>
  );
};

const ForwardedNucleonInlineSelectField = forwardRef(
  NucleonInlineSelectField,
) as <ItemType extends ListItemProps>(
  props: InlineSelectProps<ItemType> & { ref?: ForwardedRef<HTMLDivElement> },
) => ReactElement;

/** Legacy InlineSelect props in: Nucleon InlineSelect when every item is a plain text. */
export const NucleonInlineSelect = forwardRef(
  <ItemType extends ListItemProps>(
    props: InlineSelectProps<ItemType>,
    ref: ForwardedRef<HTMLDivElement>,
  ) =>
    isPlainDataSource(props.dataSource) ? (
      <ForwardedNucleonInlineSelectField {...props} ref={ref} />
    ) : (
      <LegacyInlineSelectFallback {...props} />
    ),
) as <ItemType extends ListItemProps>(
  props: InlineSelectProps<ItemType> & { ref?: ForwardedRef<HTMLDivElement> },
) => ReactElement;

export default NucleonInlineSelect;
