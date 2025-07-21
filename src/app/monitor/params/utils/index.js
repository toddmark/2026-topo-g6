import { getArray, tryParse } from "@/utils/index";

export const formatMacData = (rows) => {
  rows = getArray(rows);

  return rows.map((item) => {
    const value = tryParse(item.value);
    let { manufacturerInCn, manufacturerInEn } = value;

    // 如果中文厂商为空，则使用英文厂商
    if (!manufacturerInCn) {
      manufacturerInCn = manufacturerInEn;
    }

    let manufacturer = "";

    // 如果中文厂商不为空，则使用中文厂商
    if (manufacturerInCn) {
      manufacturer = manufacturerInCn;
    }

    // 如果英文厂商不为空且与中文厂商不一致，则添加英文厂商
    if (manufacturerInEn && manufacturerInCn !== manufacturerInEn) {
      manufacturer += " (" + manufacturerInEn + ")";
    }

    return {
      ...item,
      _manufacturer: manufacturer,
    };
  });
};
