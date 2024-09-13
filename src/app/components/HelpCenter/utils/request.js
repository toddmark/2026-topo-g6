import kbTypeService from "@/api/kb/kbSetting/kbType/kbTypeService";
import kbKnowledgeService from "@/api/kb/kbKnowledge/kbKnowledgeService";
import { getArray, getObject } from "@/utils/index";
import { label2Value } from "./config";
import { formatList } from "./util";

let categoryList = [];

export const queryCategory = async ({ useCache }) => {
  useCache({ categoryList });

  const result = { res: null, categoryList: [] };

  try {
    const res = await kbTypeService.getTree();

    if (res.status === 200) {
      result.categoryList = getArray(res.data)
        .filter((item) => item.flag === "0")
        .reduce((categoryList, item) => {
          const { label } = item;
          const config = getObject(label2Value[label]);
          const { value } = config;

          if (value) {
            categoryList.push({ label, value, list: [] });
          }

          return categoryList;
        }, [])
        .slice(0, 3);

      categoryList = JSON.parse(JSON.stringify(result.categoryList));
    }

    result.res = res;
  } catch (err) {
    console.error(err);
  }

  return result;
};

export const search = async ({ word, category }) => {
  const reqData = {
    categoryList: [category],
    tagList: [],
    word,
    size: 5,
  };
  const result = { res: null, list: [] };

  try {
    const res = await kbKnowledgeService.searchKnowledge(reqData);

    if (res.status === 200) {
      const data = getArray(res.data);
      result.list = formatList({ list: data, word, category });
    }

    result.res = res;
  } catch (err) {
    console.error(err);
  }

  return result;
};
