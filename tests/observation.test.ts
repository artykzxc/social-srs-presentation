import { describe, it, expect } from 'vitest';
import { summarize } from '../src/observation';

describe('учебное наблюдение', () => {
  it.each([0, 1, 7, 10])('сохраняет десять наблюдений при %i случаях поддержки', n => {
    expect(summarize(n)).toEqual({ supported: n, other: 10 - n, percent: n * 10 });
  });
  it.each([-1, 11, 1.5, NaN])('отклоняет недопустимое число %i', n => {
    expect(() => summarize(n)).toThrow(RangeError);
  });
});
