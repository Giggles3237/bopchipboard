import { saleDateKey, requireSaleDateKey, saleLocalDate, saleInDateRange } from './saleDate';

test.each([
  '2026-12-31', '2026-12-31T00:00:00.000Z',
  '2026-12-31T23:59:59.999Z', '2026-12-31 18:30:00'
])('month-end sale %s belongs in December, not January', raw => {
  expect(saleInDateRange(raw, new Date(2026, 11, 1), new Date(2026, 11, 31))).toBe(true);
  expect(saleInDateRange(raw, new Date(2027, 0, 1), new Date(2027, 0, 31))).toBe(false);
  expect(saleDateKey(saleLocalDate(raw))).toBe('2026-12-31');
  expect(requireSaleDateKey(raw)).toBe('2026-12-31');
});

test('first day, leap day, and DST boundaries are inclusive', () => {
  expect(saleInDateRange('2027-01-01T00:00:00.000Z', new Date(2027,0,1), new Date(2027,0,31))).toBe(true);
  expect(saleInDateRange('2027-01-01', new Date(2026,11,1), new Date(2026,11,31))).toBe(false);
  expect(saleInDateRange('2028-02-29T23:59:59Z', new Date(2028,1,1), new Date(2028,1,29))).toBe(true);
  expect(saleDateKey(new Date(2027,2,14,23,59))).toBe('2027-03-14');
  expect(saleDateKey(new Date(2026,11,31,23,59))).toBe('2026-12-31');
  expect(saleInDateRange('2026-12-31T23:59:59Z', new Date(2026,11,31), new Date(2026,11,31))).toBe(true);
});

test('invalid and cleared dates do not enter totals or get saved', () => {
  for (const raw of [null, '', '2027-02-29', '2026-13-01', new Date(NaN)]) {
    expect(saleDateKey(raw)).toBeNull();
    expect(saleInDateRange(raw, new Date(2026,11,1), new Date(2026,11,31))).toBe(false);
    expect(() => requireSaleDateKey(raw)).toThrow('valid delivery date');
  }
});
