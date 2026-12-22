import { describe, expect, it } from 'vitest';

import { unwrapDependencyPreload } from '../unwrap-dependency-preload-plugin';

// The shape @synerise/nucleon 0.9 ships in dist/Code/Code.js and CodeEditor.js.
const SHIPPED = `const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["Code/monaco.js"])))=>i.map(i=>d[i]);
import { __vitePreload } from "../_virtual/preload-helper.js";
import { forwardRef } from "react";
const CodeMonaco = lazy(() => __vitePreload(() => import("./CodeMonaco.js"), true ? __vite__mapDeps([0]) : void 0));
__vitePreload(async () => {
  const { colorizeLines } = await import("./monaco.js");
  return { colorizeLines };
}, true ? __vite__mapDeps([0]) : void 0).then(() => {});
`;

describe('unwrapDependencyPreload', () => {
  it('leaves no __vitePreload or __vite__mapDeps for the app build to clash with', () => {
    const code = unwrapDependencyPreload(SHIPPED) ?? '';
    expect(code).not.toContain('__vitePreload');
    expect(code).not.toContain('__vite__mapDeps');
    expect(code).not.toContain('preload-helper');
  });

  it('keeps every dynamic import, behind a pass-through', () => {
    const code = unwrapDependencyPreload(SHIPPED) ?? '';
    expect(code).toContain('const __dependencyPreload = (load) => load();');
    expect(code).toContain('__dependencyPreload(() => import("./CodeMonaco.js")');
    expect(code).toContain('await import("./monaco.js")');
    expect(code).toContain('import { forwardRef } from "react";');
  });

  it('runs the loader and returns what it resolves', async () => {
    const code = unwrapDependencyPreload(
      'import { __vitePreload } from "./_virtual/preload-helper.js";\n' +
        'export const run = () => __vitePreload(async () => 42, []);\n',
    );
    const module = await import(
      `data:text/javascript,${encodeURIComponent(code ?? '')}`
    );
    await expect(module.run()).resolves.toBe(42);
  });

  it('returns null for a module without the helper import', () => {
    expect(unwrapDependencyPreload('export const a = import("./a.js");')).toBe(
      null,
    );
  });
});
