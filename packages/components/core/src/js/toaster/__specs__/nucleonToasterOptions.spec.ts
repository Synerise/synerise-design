import { TOASTER_DEFAULTS } from '../constants';
import {
  toNucleonTimeout,
  toNucleonToasterOptions,
} from '../nucleon/nucleonToasterOptions';

describe('toNucleonToasterOptions', () => {
  it('drops nothing for TOASTER_DEFAULTS and keeps Nucleon’s timeout', () => {
    expect(toNucleonToasterOptions(TOASTER_DEFAULTS)).toEqual({ dropped: [] });
  });

  it('reads toastOptions.duration as the provider timeout', () => {
    expect(
      toNucleonToasterOptions({ toastOptions: { duration: 8000 } }).timeout,
    ).toBe(8000);
    expect(
      toNucleonToasterOptions({ toastOptions: { duration: Infinity } }).timeout,
    ).toBe(0);
  });

  it('reads containerStyle.zIndex as a string', () => {
    expect(
      toNucleonToasterOptions({ containerStyle: { zIndex: 9999999 } }).zIndex,
    ).toBe('9999999');
  });

  it('names every option Nucleon has no place for', () => {
    expect(
      toNucleonToasterOptions({
        position: 'top-center',
        gutter: 16,
        reverseOrder: true,
        containerStyle: { padding: '8px', zIndex: 5 },
        containerClassName: 'toasts',
        toastOptions: { duration: 1000, style: { color: 'red' } },
      }).dropped,
    ).toEqual([
      'position',
      'gutter',
      'reverseOrder',
      'containerStyle.padding',
      'toastOptions.style',
      'containerClassName',
    ]);
  });
});

describe('toNucleonTimeout', () => {
  it('passes a finite duration and turns Infinity into 0', () => {
    expect(toNucleonTimeout(3000)).toBe(3000);
    expect(toNucleonTimeout(Number.POSITIVE_INFINITY)).toBe(0);
  });
});
