import { mergeTriggerProps } from '../utils/mergeTriggerProps';

describe('mergeTriggerProps', () => {
  it('keeps the trigger prop when the child passes undefined', () => {
    const onClick = vi.fn();

    const merged = mergeTriggerProps(
      { onClick, 'data-testid': 'trigger' },
      { onClick: undefined, 'data-testid': undefined },
    );

    expect(merged.onClick).toBe(onClick);
    expect(merged['data-testid']).toBe('trigger');
  });

  it('chains handlers both define, child first', () => {
    const calls: string[] = [];
    const event = { type: 'click' };

    const merged = mergeTriggerProps(
      { onClick: (e: unknown) => calls.push(`trigger:${e === event}`) },
      { onClick: (e: unknown) => calls.push(`child:${e === event}`) },
    );
    (merged.onClick as (e: unknown) => void)(event);

    expect(calls).toEqual(['child:true', 'trigger:true']);
  });

  it('lets the child win for plain props', () => {
    const merged = mergeTriggerProps(
      { className: 'trigger', 'aria-haspopup': 'menu' },
      { className: 'child', 'aria-haspopup': 'dialog' },
    );

    expect(merged).toEqual({ className: 'child', 'aria-haspopup': 'dialog' });
  });

  it('takes a child handler the trigger does not define', () => {
    const onKeyDown = vi.fn();

    expect(mergeTriggerProps({}, { onKeyDown }).onKeyDown).toBe(onKeyDown);
  });
});
