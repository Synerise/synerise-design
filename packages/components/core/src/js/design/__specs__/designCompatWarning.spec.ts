import { designCompatWarning } from '../designCompatWarning';

describe('designCompatWarning', () => {
  it('warns once per component and prop', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    designCompatWarning('ds-x', 'color', 'dropped');
    designCompatWarning('ds-x', 'color', 'dropped');
    designCompatWarning('ds-x', 'size', 'changed');

    expect(warn).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenCalledWith('[nucleon-compat] ds-x color: dropped');
    warn.mockRestore();
  });
});
