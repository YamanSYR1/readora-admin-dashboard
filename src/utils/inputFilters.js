// بخلي الارقام بس بالفيلد
export const digitsOnly = (value) => value.replace(/\D/g, '');

//بخلي ارقام عشرية بالفيلد
export const decimalOnly = (value, maxDecimals = 2) => {
  const cleaned = value.replace(/[^\d.]/g, '');
  const [integer, ...rest] = cleaned.split('.');
  if (rest.length === 0) return integer;
  return `${integer}.${rest.join('').slice(0, maxDecimals)}`;
};
