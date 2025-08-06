import { getString } from "@/utils/index";

export function escapeQuotes(str) {
  str = getString(str);
  let result = '';
  let i = 0;

  while (i < str.length) {
    if (str[i] === '\\') {
      // 处理反斜杠序列
      let backslashes = 0;
      let j = i;
      while (j < str.length && str[j] === '\\') {
        backslashes++;
        j++;
      }

      // 检查反斜杠序列后是否是双引号
      if (j < str.length && str[j] === '"') {
        // 保留所有反斜杠
        result += '\\'.repeat(backslashes);
        i = j;  // 更新索引到反斜杠序列的末尾

        // 根据反斜杠数量决定是否转义双引号
        if (backslashes % 2 === 0) {
          result += '\\'; // 添加转义反斜杠
        }
        result += '"';
        i++;
      } else {
        // 后面不是双引号，直接添加反斜杠序列
        result += '\\'.repeat(backslashes);
        i = j;
      }
    } else if (str[i] === '"') {
      // 处理未转义的双引号
      result += '\\"';
      i++;
    } else {
      // 处理普通字符
      result += str[i];
      i++;
    }
  }

  return result;
}
