import { describe, expect, it } from 'vitest';
import { videoMinutes } from './duration.ts';

describe('videoMinutes', () => {
  it.each([
    [65, 1],
    [51, 1],
    [66, 1],
    [10, 1],
    [89, 1],
    [90, 2],
    [150, 3],
  ])('%i s → %i min (redondeo al más cercano, mínimo 1)', (seconds, minutes) => {
    expect(videoMinutes(seconds)).toBe(minutes);
  });
});
