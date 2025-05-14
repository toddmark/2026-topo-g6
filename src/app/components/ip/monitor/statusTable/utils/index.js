import { getArray, getObject } from "@/utils/index";

import { SOURCE_IP, SOURCE_RESOURCE } from "./config";

export const getStatusData = (args = {}) => {
  const originalData = getObject(args.data);
  // 复制数据，避免修改原始数据
  const data = JSON.parse(JSON.stringify(originalData));
  const { defaultSource } = args;
  const sources = getArray(data.sources);

  if (sources.length > 0) {
    const isIncludeDefault = sources.some((source) => {
      return source && source.toUpperCase() === defaultSource;
    });
    const isExcludeDefault = !isIncludeDefault;

    if (isExcludeDefault) {
      sources.unshift(defaultSource);
    }
  } else {
    sources.push(defaultSource);
  }

  const cnList = sources.reduce((cnList, source) => {
    if (source && source.toUpperCase() === SOURCE_IP) {
      cnList.push("IP管理");
    } else if (source && source.toUpperCase() === SOURCE_RESOURCE) {
      cnList.push("资源管理");
    }
    return cnList;
  }, []);

  data.sources = cnList.join("，");
  data.enabled = Boolean(data.enabled);

  return data;
};
