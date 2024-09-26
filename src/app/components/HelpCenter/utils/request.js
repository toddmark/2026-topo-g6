import kbTypeService from "@/api/kb/kbSetting/kbType/kbTypeService";
import kbKnowledgeService from "@/api/kb/kbKnowledge/kbKnowledgeService";
import { getArray } from "@/utils/index";
import { getValueByLabel } from "./config";
import { formatList } from "./util";

let categoryList = [];

export const queryCategory = async ({ useCache }) => {
  useCache({ categoryList });

  const result = { res: null, categoryList: [] };

  try {
    const res = await kbTypeService.getTree();

    if (res.status === 200) {
      const data = getArray(res.data);

      result.categoryList = data
        // 过滤使用系统内置
        .filter((item) => item.flag === "0")
        .reduce((categoryList, item) => {
          const { label, id } = item;
          const value = getValueByLabel({ label });

          if (value) {
            categoryList.push({ label, value, list: [] });
          }

          return categoryList;
        }, [])
        .slice(0, 4);

      const allKnowledgeLabel = "全部知识";
      const allKnowledgeValue = getValueByLabel({ label: allKnowledgeLabel });

      result.categoryList.unshift({
        label: allKnowledgeLabel,
        value: allKnowledgeValue,
        list: [],
      });

      categoryList = JSON.parse(JSON.stringify(result.categoryList));
    }

    result.res = res;
  } catch (err) {
    console.error(err);
  }

  return result;
};

export const search = async ({ word, categoryList = [] }) => {
  const reqData = {
    categoryList,
    tagList: [],
    word,
    size: 5,
  };
  const result = { res: null, list: [] };

  try {
    const res = await kbKnowledgeService.searchKnowledge(reqData);

    if (res.status === 200) {
      const data = getArray(res.data);
      result.list = formatList({ list: data, word });
    }

    result.res = res;
  } catch (err) {
    console.error(err);
  }

  return result;
};
