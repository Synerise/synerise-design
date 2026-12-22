import { type RefObject, useLayoutEffect } from 'react';

import { TabContainer } from '../Tab/Tab.styles';

// A styled component stringifies to its static class selector, `.<componentId>`.
const TAB_STATIC_CLASS = String(TabContainer).slice(1);

const setTestId = (element: Element | null, testId: string) => {
  if (element && element.getAttribute('data-testid') !== testId) {
    element.setAttribute('data-testid', testId);
  }
};

const setClass = (element: Element, name: string, isOn: boolean) => {
  if (element.classList.contains(name) !== isOn) {
    element.classList.toggle(name, isOn);
  }
};

/**
 * Puts the legacy test ids and classes on Nucleon's parts, which take no props per tab. Every
 * write is conditional, so the observer that calls this settles after one pass.
 */
const tagLegacyHooks = (root: HTMLElement, underscore: boolean) => {
  setTestId(root.querySelector('[data-slot="tabs-list"]'), 'tabs-container');
  setTestId(
    root.querySelector('[data-slot="tabs-more"]'),
    'tabs-dropdown-trigger',
  );
  const measure = root.querySelector('[data-slot="tabs-measure"]');
  if (measure) {
    setTestId(measure, 'ds-tabs-hidden-helper');
    setClass(measure, 'ds-hidden-helper', true);
  }
  root.querySelectorAll('[data-slot="tabs-tab"]').forEach((tab) => {
    setTestId(tab, 'tab-container');
    setClass(tab, TAB_STATIC_CLASS, true);
    setClass(tab, 'underscore', underscore);
    setClass(tab, 'active', tab.getAttribute('aria-selected') === 'true');
    setTestId(
      tab.querySelector('[data-slot="tabs-label"]'),
      'ds-tabs-tab-label',
    );
    setTestId(tab.querySelector('[data-slot="icon"]'), 'ds-tabs-tab-icon');
  });
};

/**
 * Keeps the legacy hooks on the strip. Nucleon's Tabs re-renders on its own (after measuring, on
 * resize, on a pick), so a MutationObserver re-tags whatever it changes.
 */
export const useLegacyTabHooks = (
  rootRef: RefObject<HTMLElement>,
  underscore: boolean,
) => {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return undefined;
    }
    tagLegacyHooks(root, underscore);
    if (typeof MutationObserver === 'undefined') {
      return undefined;
    }
    const observer = new MutationObserver(() =>
      tagLegacyHooks(root, underscore),
    );
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-selected', 'class', 'data-testid'],
    });
    return () => observer.disconnect();
  });
};
