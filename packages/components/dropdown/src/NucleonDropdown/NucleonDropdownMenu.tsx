import '@synerise/nucleon/DropdownMenu/styles';
import '@synerise/nucleon/Icon/styles';

import { useMergeRefs } from '@floating-ui/react';
import copy from 'copy-to-clipboard';
import React, {
  cloneElement,
  forwardRef,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type Ref,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import {
  designCompatWarning,
  isLegacyIcon,
  LegacyDesignScope,
  OuterDesignScope,
  registerOverlay,
  toNucleonPosition,
  useLayerContainer,
  withOuterDesign,
} from '@synerise/ds-core';
import type { ListItemProps } from '@synerise/ds-list-item';
import { getPopupContainer as getPopupContainerDefault } from '@synerise/ds-utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuGroupLabel,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@synerise/nucleon/DropdownMenu';
import { Check, Icon as NucleonIcon } from '@synerise/nucleon/Icon';

import type { DropdownMenuProps } from '../components/DropdownMenu/DropdownMenu.types';
import { DropdownMenu as LegacyDropdownMenu } from '../components/DropdownMenu/LegacyDropdownMenu';
import { isSplitFooter } from '../utils/isSplitFooter';
import { mergeTriggerProps } from './mergeTriggerProps';
import {
  type CopyConfig,
  droppedPopoverNotes,
  isDismissal,
  type MenuEntry,
  menuFallbackReason,
  type Note,
  type OpenChangeReason,
  testIds,
  toItemData,
  toMenuEntries,
  toWidth,
  uniqueNotes,
} from './NucleonDropdown.map';
import { WrapperTrigger } from './WrapperTrigger';

const OWNER = 'ds-dropdown';
const LEGACY_DEFAULT_PLACEMENT = 'bottomLeft';

const guessNativeButton = (trigger: unknown) =>
  isValidElement(trigger) &&
  (typeof trigger.type === 'string'
    ? trigger.type === 'button'
    : !isLegacyIcon(trigger));

const useNotes = (notes: Note[]) => {
  const key = notes.map((note) => note.prop).join('|');
  const notesRef = useRef(notes);
  notesRef.current = notes;
  useEffect(() => {
    if (!key) {
      return;
    }
    for (const note of notesRef.current) {
      designCompatWarning(OWNER, note.prop, note.message);
    }
  }, [key]);
};

/**
 * A trigger element that gets the outer design back inside a legacy fallback. ds-popover clones
 * its `asChild` child with the trigger props and ref; this merges both into the caller's element.
 */
type TriggerElement = ReactElement<Record<string, unknown>> & {
  ref?: Ref<HTMLElement>;
};

const OuterTrigger = forwardRef<
  HTMLElement,
  { element: TriggerElement } & Record<string, unknown>
>(({ element: elementProp, ...props }, ref) => {
  const element = elementProp as TriggerElement;
  const elementRef = element.ref;
  const mergedRef = useMergeRefs([ref, elementRef]);
  return (
    <OuterDesignScope>
      {cloneElement(element, {
        ...mergeTriggerProps(props, element.props),
        ref: mergedRef,
      })}
    </OuterDesignScope>
  );
});
OuterTrigger.displayName = 'OuterTrigger';

const withOuterItems = <ItemType extends ListItemProps>(
  items: ItemType[],
): ItemType[] =>
  items.map((item) => ({
    ...item,
    text: withOuterDesign(item.text),
    children: withOuterDesign(item.children),
    description: withOuterDesign(item.description),
    ...(typeof item.prefixel !== 'function' && {
      prefixel: withOuterDesign(item.prefixel),
    }),
    ...(typeof item.suffixel !== 'function' && {
      suffixel: withOuterDesign(item.suffixel),
    }),
    ...(item.subMenu && { subMenu: withOuterItems(item.subMenu) }),
  }));

/**
 * `DropdownMenu` under `design="nucleon"`: a Nucleon DropdownMenu built from `dataSource`, or the
 * legacy menu in a LegacyDesignScope for what a Nucleon menu has no form for.
 */
export const NucleonDropdownMenu = <ItemType extends ListItemProps>(
  props: DropdownMenuProps<ItemType>,
) => {
  const fallback = menuFallbackReason(props);
  useNotes(fallback ? [fallback] : []);
  if (fallback) {
    const { children, asChild, dataSource, footer } = props;
    const trigger =
      asChild && isValidElement(children) ? (
        <OuterTrigger element={children} />
      ) : (
        withOuterDesign(children)
      );
    return (
      <LegacyDesignScope>
        <LegacyDropdownMenu
          {...props}
          dataSource={withOuterItems(dataSource)}
          footer={
            isSplitFooter(footer)
              ? {
                  left: withOuterDesign(footer.left),
                  right: withOuterDesign(footer.right),
                }
              : withOuterDesign(footer)
          }
        >
          {trigger}
        </LegacyDropdownMenu>
      </LegacyDesignScope>
    );
  }
  return <NucleonMenu {...props} />;
};

const CheckMark = () => <NucleonIcon glyph={Check} />;

type RenderOptions = {
  isKeptOpen: boolean;
  close: () => void;
};

type CopyItemProps = {
  entry: Extract<MenuEntry, { kind: 'item' }>;
  copy: CopyConfig;
  rowProps: Record<string, unknown>;
  trailing: ReactNode;
  options: RenderOptions;
};

/** A copyable row: copies on press, shows its copied label, then runs onClick and closes, as legacy. */
const CopyItem = ({
  entry,
  copy: config,
  rowProps,
  trailing,
  options,
}: CopyItemProps) => {
  const [isCopied, setIsCopied] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (run: () => void, delay: number) => {
    timers.current.push(setTimeout(run, delay));
  };
  const { source } = entry;

  return (
    <DropdownMenuItem
      {...rowProps}
      trailing={trailing}
      isDestructive={entry.isDestructive}
      // Kept open while the copied label shows; it closes itself after the delay.
      isKeptOpen
      onClick={(event) => {
        copy(config.value);
        setIsCopied(true);
        later(() => setIsCopied(false), config.resetAfter);
        const finish = () => {
          source.onClick?.(toItemData(source, source.key, event));
          if (!options.isKeptOpen) {
            options.close();
          }
        };
        if (config.clickDelay) {
          later(finish, config.clickDelay);
        } else {
          finish();
        }
      }}
    >
      {isCopied && config.copiedLabel !== undefined
        ? config.copiedLabel
        : entry.label}
    </DropdownMenuItem>
  );
};

const renderEntries = (
  entries: MenuEntry[],
  options: RenderOptions,
): ReactNode =>
  entries.map((entry) => {
    if (entry.kind === 'separator') {
      return <DropdownMenuSeparator key={entry.key} />;
    }
    if (entry.kind === 'group') {
      return (
        <DropdownMenuGroup key={entry.key}>
          <DropdownMenuGroupLabel>{entry.label}</DropdownMenuGroupLabel>
          {renderEntries(entry.entries, options)}
        </DropdownMenuGroup>
      );
    }
    const { source } = entry;
    const trailing =
      entry.isChecked || entry.trailing !== undefined ? (
        <>
          {entry.trailing}
          {entry.isChecked && <CheckMark />}
        </>
      ) : undefined;
    const rowProps = {
      leading: entry.leading ?? undefined,
      description: entry.description ?? undefined,
      isDisabled: entry.isDisabled,
      ...(source.className && { className: source.className }),
      ...(source['data-testid' as keyof ListItemProps] !== undefined && {
        'data-testid': source['data-testid' as keyof ListItemProps],
      }),
    };
    if (entry.subMenu) {
      return (
        <DropdownMenuSub key={entry.key}>
          <DropdownMenuSubTrigger {...rowProps}>
            {entry.label}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            {renderEntries(entry.subMenu, options)}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      );
    }
    if (entry.copy) {
      return (
        <CopyItem
          key={entry.key}
          entry={entry}
          copy={entry.copy}
          rowProps={rowProps}
          trailing={trailing}
          options={options}
        />
      );
    }
    return (
      <DropdownMenuItem
        key={entry.key}
        {...rowProps}
        trailing={trailing}
        isDestructive={entry.isDestructive}
        isKeptOpen={options.isKeptOpen}
        onClick={(event) =>
          source.onClick?.(toItemData(source, source.key, event))
        }
      >
        {entry.label}
      </DropdownMenuItem>
    );
  });

const NucleonMenu = <ItemType extends ListItemProps>({
  dataSource,
  children,
  placement = LEGACY_DEFAULT_PLACEMENT,
  maxVisibleItems,
  size = 'auto',
  open,
  onOpenChange,
  onDismiss,
  getPopupContainer = getPopupContainerDefault,
  disabled,
  asChild,
  hideOnItemClick = true,
  overlayStyle,
  overlayClassName,
  overlayHTMLAttributes,
  popoverProps,
  popoverTriggerProps,
}: DropdownMenuProps<ItemType>) => {
  const [isOpen, setIsOpen] = useState(open);
  useEffect(() => {
    if (open !== undefined) {
      setIsOpen(open);
    }
  }, [open]);
  const toggleOpen = (openState: boolean) => {
    onOpenChange?.(openState);
    setIsOpen(openState);
  };
  const triggerRef = useRef<HTMLElement | null>(null);
  const container = useLayerContainer({
    layer: 'dropdown-menu',
    zIndex: popoverProps?.zIndex,
    getPopupContainer,
    anchorRef: triggerRef,
  });

  const closeRef = useRef(() => toggleOpen(false));
  closeRef.current = () => toggleOpen(false);
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    return registerOverlay({
      kind: 'dropdown',
      close: () => closeRef.current(),
    });
  }, [isOpen]);

  const triggerElement =
    asChild && isValidElement(children) ? (
      children
    ) : (
      <WrapperTrigger>{children}</WrapperTrigger>
    );
  const [isNativeButton, setIsNativeButton] = useState(() =>
    guessNativeButton(triggerElement),
  );
  useLayoutEffect(() => {
    const element = triggerRef.current;
    if (element && (element.tagName === 'BUTTON') !== isNativeButton) {
      setIsNativeButton(element.tagName === 'BUTTON');
    }
  });

  const { entries, notes } = toMenuEntries(dataSource);
  useNotes(
    uniqueNotes([
      ...notes,
      ...droppedPopoverNotes(popoverProps),
      ...(maxVisibleItems !== undefined
        ? [
            {
              prop: 'maxVisibleItems',
              message: 'the Nucleon list grows to the room there is',
            },
          ]
        : []),
    ]),
  );

  if (disabled || dataSource.length === 0) {
    return <>{children}</>;
  }

  const { position } = toNucleonPosition({
    placement,
    offsetConfig: popoverProps?.offsetConfig,
  });
  const width = toWidth(size);
  const ids = testIds(popoverProps?.testId);

  const handleOpenChange = (
    nextOpen: boolean,
    details: { reason: OpenChangeReason; event?: Event },
  ) => {
    toggleOpen(nextOpen);
    if (!nextOpen && isDismissal(details.reason)) {
      onDismiss?.(details.event, details.reason as 'outside-press');
    }
  };

  const { className: attributesClassName, ...layerAttributes } =
    overlayHTMLAttributes ?? {};

  return (
    <DropdownMenu
      isOpen={Boolean(isOpen)}
      onOpenChange={handleOpenChange}
      {...(popoverProps?.initialOpen && { isDefaultOpen: true })}
    >
      <DropdownMenuTrigger
        {...popoverTriggerProps}
        ref={triggerRef}
        render={triggerElement}
        isCustomElement={!isNativeButton}
        data-popover-trigger="true"
        data-testid={ids.trigger}
      />
      <DropdownMenuContent
        {...position}
        {...layerAttributes}
        container={container}
        className={[overlayClassName, attributesClassName]
          .filter(Boolean)
          .join(' ')}
        style={{
          ...(width.isAnchorWidth
            ? { width: 'var(--anchor-width)' }
            : width.style),
          ...overlayStyle,
        }}
        {...(popoverProps?.returnFocus === false && { finalFocus: false })}
        data-popover-content="true"
        data-popover-dropdown-menu="true"
        data-testid={ids.content}
      >
        {renderEntries(entries, {
          isKeptOpen: !hideOnItemClick,
          close: () => toggleOpen(false),
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NucleonDropdownMenu;
