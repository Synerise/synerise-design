import React, {
  cloneElement,
  Fragment,
  type HTMLAttributes,
  isValidElement,
  type MutableRefObject,
  type ReactElement,
  type ReactNode,
  type Ref,
  useCallback,
  useMemo,
} from 'react';

import * as S from './NucleonTooltip.styles';

type Props = Record<string, unknown>;

export const assignRef = <T,>(ref: Ref<T> | undefined, node: T | null) => {
  if (typeof ref === 'function') {
    ref(node);
  } else if (ref) {
    (ref as MutableRefObject<T | null>).current = node;
  }
};

export const useMergedRefs = <T,>(...refs: (Ref<T> | undefined)[]) => {
  const merge = () => (node: T | null) => {
    for (const ref of refs) {
      assignRef(ref, node);
    }
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: the refs themselves are the dependencies
  return useMemo(merge, refs);
};

const isHandler = (key: string, value: unknown) =>
  /^on[A-Z]/.test(key) && typeof value === 'function';

/**
 * Legacy's precedence: the element's own props win over the trigger's, except handlers, which
 * both run (the element's first).
 */
export const mergeTriggerProps = (trigger: object, own: object): Props => {
  const ownProps = own as Props;
  const merged: Props = { ...trigger, ...ownProps };
  for (const [key, value] of Object.entries(trigger)) {
    const ownValue = ownProps[key];
    if (isHandler(key, value) && isHandler(key, ownValue)) {
      merged[key] = (...args: unknown[]) => {
        (ownValue as (...a: unknown[]) => void)(...args);
        (value as (...a: unknown[]) => void)(...args);
      };
    }
  }
  return merged;
};

export const joinIds = (...ids: unknown[]) =>
  ids.filter((id) => typeof id === 'string' && id).join(' ') || undefined;

/** One element that can take the trigger's props; a Fragment cannot. */
export const isTriggerElement = (
  node: ReactNode,
): node is ReactElement<Props> =>
  isValidElement(node) && node.type !== Fragment;

// React 18 keeps an element's ref on the element.
export const refOf = (element: ReactElement) =>
  (element as unknown as { ref?: Ref<HTMLElement> | null }).ref ?? undefined;

type TriggerProps = HTMLAttributes<HTMLElement> & {
  ref?: Ref<HTMLElement>;
  'data-slot'?: string;
};

type ElementTriggerProps = {
  element: ReactElement<Props>;
  triggerProps: TriggerProps;
  attributes: Props;
  /** The tooltip's own ref, which legacy gave the element. */
  forwardedRef?: Ref<HTMLElement>;
};

/**
 * The consumer's element as the trigger, behind legacy's hidden anchor. Base UI gets the element's
 * DOM node from the anchor, as legacy's Popover did: the element's own ref may be missing or an
 * imperative handle. The element keeps its own ref and gets the tooltip's, as before.
 */
const ElementTrigger = ({
  element,
  triggerProps,
  attributes,
  forwardedRef,
}: ElementTriggerProps) => {
  // A Nucleon part's own data-slot stays: the trigger's would replace it.
  const { ref: triggerRef, 'data-slot': _slot, ...rest } = triggerProps;
  const anchorRef = useCallback(
    (anchor: HTMLSpanElement | null) => {
      const node = anchor?.nextElementSibling;
      assignRef(triggerRef, node instanceof HTMLElement ? node : null);
    },
    [triggerRef],
  );
  const ref = useMergedRefs(forwardedRef, refOf(element));
  const own = element.props;

  return (
    <>
      <S.TriggerAnchor aria-hidden="true" hidden ref={anchorRef} />
      {cloneElement(element, {
        ...mergeTriggerProps({ ...rest, ...attributes }, own),
        'aria-describedby': joinIds(
          own['aria-describedby'],
          rest['aria-describedby'],
        ),
        'aria-controls': attributes['aria-controls'] ?? own['aria-controls'],
        'data-state': attributes['data-state'],
        ref,
      })}
    </>
  );
};

type RenderTriggerOptions = {
  children: ReactNode;
  triggerProps: TriggerProps;
  attributes: Props;
  forwardedRef?: Ref<HTMLElement>;
};

const TriggerBox = ({
  children,
  triggerProps,
  attributes,
  forwardedRef,
}: RenderTriggerOptions) => {
  const { ref: triggerRef, 'data-slot': _slot, ...rest } = triggerProps;
  const ref = useMergedRefs(triggerRef, forwardedRef);
  return (
    <S.TriggerBox {...rest} {...attributes} ref={ref}>
      {children}
    </S.TriggerBox>
  );
};

/**
 * Renders what the tooltip wraps as its trigger: one element takes the trigger's props itself,
 * anything else is wrapped in a box, as legacy did.
 */
export const renderTrigger = ({
  children,
  ...options
}: RenderTriggerOptions) =>
  isTriggerElement(children) ? (
    <ElementTrigger element={children} {...options} />
  ) : (
    <TriggerBox {...options}>{children}</TriggerBox>
  );
