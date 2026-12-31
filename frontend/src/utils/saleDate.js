// Sale delivery dates are calendar dates. Never compare UTC instants to local
// midnight: a DATE returned by the API may be serialized as an ISO timestamp.
export function saleDateKey(value) {
  let key;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    key = [String(value.getFullYear()).padStart(4, '0'),
      String(value.getMonth() + 1).padStart(2, '0'),
      String(value.getDate()).padStart(2, '0')].join('-');
  } else if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}(?:$|T| )/.test(value)) {
    key = value.slice(0, 10);
  } else {
    return null;
  }
  const [year, month, day] = key.split('-').map(Number);
  const check = new Date(0);
  check.setUTCFullYear(year, month - 1, day);
  if (year < 1 || year > 9999 || check.getUTCFullYear() !== year ||
      check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    return null;
  }
  return key;
}

export function requireSaleDateKey(value) {
  const key = saleDateKey(value);
  if (!key) throw new Error('Please select a valid delivery date.');
  return key;
}

// React DatePicker and date-fns expect local dates, not UTC-parsed YYYY-MM-DD.
export function saleLocalDate(value) {
  const key = saleDateKey(value);
  if (!key) return new Date(NaN);
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);
  return date;
}

// The end date is inclusive for the entire calendar day, not just midnight.
export function saleInDateRange(value, start, end) {
  const key = saleDateKey(value);
  const first = saleDateKey(start);
  const last = saleDateKey(end);
  return Boolean(key && (!first || key >= first) && (!last || key <= last));
}
