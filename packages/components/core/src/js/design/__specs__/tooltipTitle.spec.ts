import { tooltipTitle } from '../tooltipTitle';

describe('tooltipTitle', () => {
  it('keeps the title and names the other props', () => {
    expect(
      tooltipTitle({ title: 'Save', placement: 'top' } as {
        title: string;
      }),
    ).toEqual({ title: 'Save', dropped: ['placement'] });
  });

  it('ignores props set to undefined', () => {
    expect(
      tooltipTitle({ title: 'Save', placement: undefined } as {
        title: string;
      }),
    ).toEqual({ title: 'Save', dropped: [] });
  });

  it('returns no title for missing props', () => {
    expect(tooltipTitle(undefined)).toEqual({ title: undefined, dropped: [] });
    expect(tooltipTitle(null)).toEqual({ title: undefined, dropped: [] });
  });
});
