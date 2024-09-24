import { getArray, getString } from "@/utils/index";
import { label2Key, label2KeyOfImport } from "./config";

export const formatList = (list) => {
  list = getArray(list);

  const formatedList = list.map((item) => {
    const newItem = {};

    const labels = Object.keys(label2Key);
    labels.forEach((label) => {
      const { key, getValue } = label2Key[label];
      const originalValue = getString(item[label]).trim();
      const value =
        typeof getValue === "function"
          ? getValue({ originalValue })
          : originalValue;
      newItem[key] = value;
    });

    return newItem;
  });

  return formatedList;
};

export const formatImportList = (list) => {
  list = getArray(list);

  const formatedList = list.map((item) => {
    const newItem = {};

    const labels = Object.keys(label2KeyOfImport);
    labels.forEach((label) => {
      const { key, getValue } = label2KeyOfImport[label];
      const originalValue = getString(item[label]).trim();
      const value =
        typeof getValue === "function"
          ? getValue({ originalValue })
          : originalValue;

      newItem[key] = value;
    });

    return newItem;
  });

  return formatedList;
};
