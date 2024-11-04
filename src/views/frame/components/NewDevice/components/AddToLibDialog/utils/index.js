import { getString } from "@/utils/index";

const symbol = "-";

export const composeValue = (node) => {
  const { id, isLeaf } = node;

  return [id, isLeaf].join(symbol);
};

export const splitValue = ({ value }) => {
  value = getString(value);
  return value ? value.split(symbol) : [];
};
