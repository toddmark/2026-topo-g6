export const getStringValue = (params = {}) => {
  const { value } = params;
  const type = typeof value;

  if ("number" === type && !Number.isNaN(value)) {
    return String(value);
  } else {
    return value;
  }
};
