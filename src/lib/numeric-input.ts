// Keeps letters out of the fields that ask for numbers. The forms call these while the person
// types (so a letter never appears) and the server schemas use `isValidPhone` again, because a
// browser filter is a convenience and never the only check.

/** Digits only, optionally cut to a maximum length. */
export function onlyDigits(value: string, maxLength = Number.POSITIVE_INFINITY): string {
  return value.replace(/\D/g, "").slice(0, maxLength);
}

/** Digits and at most one decimal point, with a limit of decimals (money: 2). A comma counts as the point. */
export function onlyDecimal(value: string, maxDecimals = 2): string {
  const cleaned = value.replace(",", ".").replace(/[^0-9.]/g, "");
  const firstDot = cleaned.indexOf(".");
  if (firstDot === -1) return cleaned;
  const whole = cleaned.slice(0, firstDot);
  const decimals = cleaned.slice(firstDot + 1).replace(/\./g, "").slice(0, maxDecimals);
  return maxDecimals === 0 ? whole : `${whole}.${decimals}`;
}

/** The characters a phone number may have: digits, spaces, parentheses, dashes and a leading plus. */
export function onlyPhone(value: string, maxLength = 20): string {
  const cleaned = value.replace(/[^0-9+()\-\s]/g, "");
  const plus = cleaned.startsWith("+") ? "+" : "";
  return (plus + cleaned.replace(/\+/g, "")).slice(0, maxLength);
}

/** A phone is valid with only those characters and between 10 and 15 digits. */
export function isValidPhone(value: string): boolean {
  if (!/^\+?[0-9()\-\s]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, "").length;
  return digits >= 10 && digits <= 15;
}
