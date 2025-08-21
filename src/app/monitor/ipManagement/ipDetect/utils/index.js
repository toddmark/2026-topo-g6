const isNumberLike = (item) =>
  typeof item === "number" || (typeof item === "string" && /^\d+$/.test(item));

export const getFilteredNumber = ({ list }) => {
  return list.filter(isNumberLike);
};

export const ifAllNumber = ({ list }) => {
  return list.every(isNumberLike);
};
