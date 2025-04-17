import { getArray, getString } from "@/utils/index";
import utils from "@/utils/utils";
const { uuid } = utils;

const validateRequired = ({ account }) => {
  const requiredProps = ["name", "mobile"];

  return requiredProps.every((prop) => {
    const value = account[prop];

    if (typeof value === "string") {
      return value && value.trim();
    } else {
      return value;
    }
  });
};

const getLineThrough = ({ row, accountsMap }) => {
  // 默认划掉
  let lineThrough = true;
  const name = getString(row.name).trim();

  if (name) {
    // 账户存在，检查必填项
    if (accountsMap.has(name)) {
      lineThrough = validateRequired({ account: accountsMap.get(name) });
    } else {
      // 账户不存在，则不划掉，即只新增不更新
      lineThrough = false;
    }
  }

  return lineThrough;
};

export const formatImportList = ({ list, label2Key, accountsMap }) => {
  list = getArray(list);

  const formatedList = list.reduce((list, item) => {
    const newItem = {};

    const labels = Object.keys(label2Key);
    labels.forEach((label) => {
      const { key, getValue } = label2Key[label];

      if (typeof item[label] === "number") {
        item[label] = String(item[label]);
      }

      const originalValue = getString(item[label]).trim();
      const value =
        typeof getValue === "function"
          ? getValue({ originalValue })
          : originalValue;

      newItem[key] = value;
    });

    newItem.lineThrough = getLineThrough({ row: newItem, accountsMap });
    newItem.id = uuid();

    if (accountsMap.has(newItem.name)) {
      const account = accountsMap.get(newItem.name);
      if (account.flag === "1") {
        list.push(newItem);
      }
    } else {
      if (newItem.name !== "dev") {
        list.push(newItem);
      }
    }

    return list;
  }, []);

  return { formatedList };
};
