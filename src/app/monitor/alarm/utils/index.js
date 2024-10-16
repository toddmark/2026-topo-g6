export const getKeywords = ({ labels }) =>
  Array.from(new Set(labels.filter((label) => label))).join(" ");
