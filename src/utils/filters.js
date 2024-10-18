import { getString, getAllSubstrings } from "@/utils/index";

const escapeRegExp = (string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // 转义正则特殊字符
};

export const dateFormat = (value) => {
  if (!value) return "";
  let length = value.toString().length;
  if (length <= 10) {
    return moment(value * 1000).format("YYYY-MM-DD HH:mm:ss");
  }
  return moment(value).format("YYYY-MM-DD HH:mm:ss");
};

const defaultReplacement = (match) =>
  `<font style="color: #39ADFF;">${match}</font>`;

export const fuzzyMatch = (params = {}) => {
  let { keyword, content, replacement = defaultReplacement } = params;

  keyword = getString(keyword).trim();
  content = getString(content).trim();

  if (keyword.length === 0 || content.length === 0) {
    return content;
  }

  const record = {
    terms: null,
    matched: false,
  };
  const subKeywordList = getAllSubstrings({ str: keyword, sort: "desc" });

  subKeywordList.find((subKeyword) => {
    const terms = subKeyword
      .split("")
      .map((str) => escapeRegExp(str))
      .join(".*?"); // 将输入转换为模糊匹配的正则表达式
    const regex = new RegExp(terms, "i"); // 不区分大小写
    const matched = content.match(regex);

    if (matched) {
      record.matched = true;
      record.terms = terms;
    }

    return matched;
  });

  if (record.matched) {
    return content.replace(new RegExp(record.terms, "gi"), replacement);
  } else {
    return content;
  }
};

export const strictMatch = (params = {}) => {
  let { keyword, content, replacement = defaultReplacement } = params;

  keyword = getString(keyword).trim();
  content = getString(content).trim();

  if (keyword.length === 0 || content.length === 0) {
    return content;
  }

  const result = {
    matched: false,
    content,
  };

  const strictRegex = new RegExp(keyword, "i");

  // 尝试精确匹配
  if (strictRegex.test(content)) {
    result.content = content.replace(strictRegex, replacement);
    result.matched = true;
  }

  return result;
};
