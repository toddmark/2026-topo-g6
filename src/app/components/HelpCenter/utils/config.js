import { getObject } from "@/utils/index";

// 全部知识
export const ALL_KNOWLEDGE = "all_knowledge";
// 技术集锦
export const USER_MANUAL = "user_manual";
// 网管知识
export const NETWORK_MANAGEMENT_KNOWLEDGE = "network_management_knowledge";
// 处置方案
export const DISPOSAL_PLAN = "disposal_plan";
// 操作手册
export const OPERATING_MANUAL = "operating_manual";

export const label2Value = Object.freeze({
  ["全部知识"]: { value: ALL_KNOWLEDGE, size: 5 },
  ["技术集锦"]: { value: USER_MANUAL, size: 5 },
  ["网管知识"]: { value: NETWORK_MANAGEMENT_KNOWLEDGE, size: 5 },
  ["处置方案"]: { value: DISPOSAL_PLAN, size: 5 },
  ["操作手册"]: { value: OPERATING_MANUAL, size: 5 },
});

export const getValueByLabel = ({ label }) => {
  const config = getObject(label2Value[label]);
  return config;
};

export const getAllCategoryList = ({ categoryList }) => {
  return categoryList.reduce((list, category) => {
    const ifNotAll = category.value !== ALL_KNOWLEDGE;

    if (ifNotAll) {
      list.push(category.value);
    }

    return list;
  }, []);
};
