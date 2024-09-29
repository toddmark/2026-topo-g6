import { getArray, getString } from "@/utils/index";

export const formatImportList = ({ list, label2Key }) => {
  list = getArray(list);

  const formatedList = list.map((item) => {
    const newItem = {};

    const labels = Object.keys(label2Key);
    labels.forEach((label) => {
      const { key, getValue } = label2Key[label];

      if (typeof item[label] === "number") {
        item[label] = String(item[label]);
      }

      const originalValue = getString(item[label]).trim();
      const value =
        typeof getValue === "function"
          ? getValue({ originalValue })
          : originalValue;

      newItem[key] = value;
    });

    return newItem;
  });

  return { formatedList };
};
