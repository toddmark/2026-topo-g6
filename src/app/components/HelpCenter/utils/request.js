import kbTypeService from "@/api/kb/kbSetting/kbType/kbTypeService";
import kbKnowledgeService from "@/api/kb/kbKnowledge/kbKnowledgeService";
import { getArray } from "@/utils/index";
import { getValueByLabel } from "./config";
import { formatList } from "./util";

export const queryCategory = async () => {
  const result = { res: null, categoryList: [] };

  try {
    const res = await kbTypeService.getTree();

    if (res.status === 200) {
      const data = getArray(res.data);
      let sizeOfAll = 0;

      result.categoryList = data
        // 过滤使用系统内置
        .filter((item) => item.flag === "0")
        .reduce((categoryList, item) => {
          const { label, id } = item;
          const { value, size } = getValueByLabel({ label });

          if (value) {
            if (typeof size === "number") {
              sizeOfAll += size;
            }
            categoryList.push({ label, value, list: [], size });
          }

          return categoryList;
        }, [])
        .slice(0, 4);

      const allKnowledgeLabel = "全部知识";
      const { value: allKnowledgeValue, size: defaultSizeOfAll } =
        getValueByLabel({
          label: allKnowledgeLabel,
        });

      if (typeof defaultSizeOfAll === "number") {
        sizeOfAll = defaultSizeOfAll;
      } else if (sizeOfAll === 0) {
        sizeOfAll = 25;
      }

      const allCategory = {
        label: allKnowledgeLabel,
        value: allKnowledgeValue,
        list: [],
        size: sizeOfAll,
      };

      result.categoryList.unshift(allCategory);
    }

    result.res = res;
  } catch (err) {
    console.error(err);
  }

  return result;
};

export const search = async ({ word, categoryList = [], size = 5 }) => {
  const reqData = {
    categoryList,
    tagList: [],
    word,
    size,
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
