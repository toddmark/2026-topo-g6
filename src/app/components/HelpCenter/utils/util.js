import { getArray, getString } from "@/utils/index";
import { fuzzyMatch, strictMatch } from "@/utils/filters";
// 匹配颜色高亮
const keywordsColorful = (str, key) => {
  const { matched: strictMatched, content: strictMatchedContent } = strictMatch(
    { keyword: key, content: str }
  );

  // 精确匹配命中，返回精确匹配的结果
  if (strictMatched) {
    return strictMatchedContent;
  } else {
    // 否则返回模糊匹配的结果
    return fuzzyMatch({ keyword: key, content: str });
  }
};

export const formatList = ({ list, word }) => {
  list = getArray(list);

  // 记录索引
  let record = {};
  // 格式化完成的数据
  const formatted = [];

  list.forEach((item) => {
    const categoryPath = getArray(item.categoryPath);
    // 将知识标题加入到subTitle
    categoryPath.push(item.label);

    // 过滤掉一级的
    const [, title, ...subTitleList] = categoryPath;
    const subTitle = subTitleList.join("/");
    const { content } = item;
    // 在索引记录里查看是否已存在
    const index = record[title];
    let formattedItem = {};

    // 如果存在index，从 formatted 中取出 formattedItem
    if (typeof index === "number") {
      formattedItem = formatted[index];
    } else {
      // 不存在index，初始化 formattedItem
      formattedItem = { title: keywordsColorful(title, word), children: [] };
      // 记录当前 title 对应的 formattedItem 在 formatted 的索引位置
      record[title] = formatted.length;
      // 将 formattedItem 放入 formatted
      formatted.push(formattedItem);
    }

    if (typeof content === "string") {
      const tags = getString(item.tags);
      const colorfulTags = keywordsColorful(tags, word);
      const child = {
        title: keywordsColorful(subTitle, word),
        content: keywordsColorful(content, word),
        colorfulTags,
        tags,
        _data: item,
      };
      formattedItem.children.push(child);
    }
  });

  record = null;

  return formatted;
};
