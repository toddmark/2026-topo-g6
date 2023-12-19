import { getArray } from "@/utils/index";
// 匹配颜色高亮
const keywordsColorful = (str, key) => {
  const reg = new RegExp("(" + key + ")", "g");
  const newstr = str.replace(reg, "<font style='color: #39ADFF;'>$1</font>");
  return newstr;
}

export const formatList = ({ list, word, category }) => {
  list = getArray(list);

  // 记录索引
  let record = {};
  // 格式化完成的数据
  const formatted = [];

  list.forEach((item) => {
    const categoryPath = getArray(item.categoryPath);

    // 过滤掉一级的
    if (categoryPath.length > 1) {
      const [, title, ...subTitleList] = categoryPath;
      const subTitle = subTitleList.join("/");
      const { content } = item;
      // 在索引记录里查看是否已存在
      const index = record[title];
      let formattedItem = {};

      if (typeof index === "number") {
        formattedItem = formatted[index];
      } else {
        formattedItem = { title, children: [] };
        record[title] = formatted.length;
        formatted.push(formattedItem);
      }

      if (typeof content === "string") {
        const child = { title: subTitle, category, content: keywordsColorful(content, word), _data: item };
        formattedItem.children.push(child);
      }
    }
  });

  record = null;

  return formatted;
};
