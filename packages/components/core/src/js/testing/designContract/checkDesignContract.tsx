import { cleanup } from '@testing-library/react';
import React, {
  type ComponentType,
  type CSSProperties,
  createRef,
  type RefAttributes,
} from 'react';
import styled from 'styled-components';

import type { Design } from '../../DSProvider/ThemeProvider/DesignContext';
import { declarationsFor } from '../declarationsFor/declarationsFor';
import renderWithProvider from '../renderWithProvider/renderWithProvider';

type PassThroughProps = {
  className?: string;
  style?: CSSProperties;
  'data-testid'?: string;
};

export type DesignContractOptions<Props extends object> = {
  /** The package name without `ds-`: the root must carry the `ds-<name>` class. */
  name: string;
  Component: ComponentType<Props & PassThroughProps & RefAttributes<Element>>;
  /** The smallest props that render the component. */
  props: Props;
  /** Test ids the legacy component renders and the suites rely on, for these props. */
  builtInTestIds?: string[];
  /** Static members that must stay on the default export (`Select.Option`). */
  statics?: string[];
  designs?: Design[];
};

const CONTRACT_CLASS = 'design-contract-class';
const CONTRACT_TEST_ID = 'design-contract-root';
const CONTRACT_DECLARATION = 'outline-offset:7px';

/**
 * The DOM contract an adapter keeps for the code that already uses the legacy component, checked
 * in each design: the root `ds-<name>` class, className / style / data-testid / ref on the root, a
 * `styled()` override reaching it, the built-in test ids, the static members, and the same root
 * node after a re-render. Returns every violation, so a spec asserts `toEqual([])`.
 */
export const checkDesignContract = <Props extends object>({
  name,
  Component,
  props,
  builtInTestIds = [],
  statics = [],
  designs = ['legacy', 'nucleon'],
}: DesignContractOptions<Props>): string[] => {
  const violations: string[] = [];
  const staticHost = Component as unknown as Record<string, unknown>;
  for (const member of statics) {
    if (staticHost[member] === undefined) {
      violations.push(`static member ${member} is missing`);
    }
  }

  // styled() cannot infer its props over the generic Props; it takes the component's own.
  const Styled = styled(Component)`
    outline-offset: 7px;
  ` as unknown as typeof Component;

  for (const design of designs) {
    const fail = (message: string) => violations.push(`[${design}] ${message}`);
    const ref = createRef<Element>();
    const element = (
      <Component
        {...props}
        ref={ref}
        className={CONTRACT_CLASS}
        style={{ marginTop: '7px' }}
        data-testid={CONTRACT_TEST_ID}
      />
    );
    const view = renderWithProvider(element, undefined, { design });
    const root = ref.current;

    if (!(root instanceof HTMLElement)) {
      fail('the ref is not the root DOM element');
      cleanup();
      continue;
    }
    if (!root.classList.contains(`ds-${name}`)) {
      fail(`the root lacks the ds-${name} class`);
    }
    if (!root.classList.contains(CONTRACT_CLASS)) {
      fail('className does not reach the root');
    }
    if (root.style.marginTop !== '7px') {
      fail('style does not reach the root');
    }
    if (root.getAttribute('data-testid') !== CONTRACT_TEST_ID) {
      fail('data-testid does not reach the root');
    }
    for (const testId of builtInTestIds) {
      if (!view.queryByTestId(testId)) {
        fail(`the built-in test id ${testId} is missing`);
      }
    }
    view.rerender(element);
    if (ref.current !== root) {
      fail('a re-render replaced the root node');
    }
    cleanup();

    const styledRef = createRef<Element>();
    renderWithProvider(<Styled {...props} ref={styledRef} />, undefined, {
      design,
    });
    if (!declarationsFor(styledRef.current).includes(CONTRACT_DECLARATION)) {
      fail('a styled() override does not reach the root');
    }
    cleanup();
  }
  return violations;
};
