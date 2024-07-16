import { getArray } from "@/utils/index";
import { label2Key } from "./config";

export const formatList = (list) => {
  list = getArray(list);

  const formatedList = list.map((item) => {
    const newItem = {};

    const labels = Object.keys(label2Key);
    labels.forEach((label) => {
      const key = label2Key[label];
      newItem[key] = item[label];
    });

    return newItem;
  });

  return formatedList;
};
