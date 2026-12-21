/** Keeps digits only: "12ab3" -> "123" */
export const digitsOnly = (value) => value.replace(/\D/g, '');

/** Keeps digits and a single dot with at most `maxDecimals` decimals: "1.2.3x" -> "1.23" */
export const decimalOnly = (value, maxDecimals = 2) => {
  const cleaned = value.replace(/[^\d.]/g, '');
  const [integer, ...rest] = cleaned.split('.');
  if (rest.length === 0) return integer;
  return `${integer}.${rest.join('').slice(0, maxDecimals)}`;
};
