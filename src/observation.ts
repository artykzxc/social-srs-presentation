export const observations = 10;

export function summarize(supported: number) {
  if (!Number.isInteger(supported) || supported < 0 || supported > observations) {
    throw new RangeError('Число случаев должно быть целым числом от 0 до 10');
  }
  return {
    supported,
    other: observations - supported,
    percent: 100 * supported / observations,
  };
}
