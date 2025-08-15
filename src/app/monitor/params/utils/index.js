import { getArray, tryParse } from "@/utils/index";

export const formatMacData = (rows) => {
  rows = getArray(rows);

  return rows.map((item) => {
    const value = tryParse(item.value);
    const { manufacturerInCn, manufacturerInEn } = value;

    return {
      ...item,
      _manufacturerCn: manufacturerInCn,
      _manufacturerEn: manufacturerInEn,
    };
  });
};
