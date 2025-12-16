import { getArray, getString } from "@/utils/index";
import utils from "@/utils/utils";
import { ignoreMenu } from "@/views/frame/constant";
const { uuid } = utils;

const validateRequired = ({ role }) => {
  const requiredProps = ["name"];

  return requiredProps.every((prop) => {
    const value = role[prop];

    if (typeof value === "string") {
      return value && value.trim();
    } else {
      return value;
    }
  });
};

const getLineThrough = ({ row, rolesMap }) => {
  // 默认划掉
  let lineThrough = true;
  const name = getString(row.name).trim();

  if (name) {
    // 账户存在，检查必填项
    if (rolesMap.has(name)) {
      lineThrough = validateRequired({ role: rolesMap.get(name) });
    } else {
      // 账户不存在，则不划掉，即只新增不更新
      lineThrough = false;
    }
  }

  return lineThrough;
};

export const formatImportList = ({ list, label2Key, rolesMap }) => {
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

    newItem.lineThrough = getLineThrough({ row: newItem, rolesMap });
    newItem.id = uuid();

    list.push(newItem);

    return list;
  }, []);

  return { formatedList };
};

export const updatePermissionIdListByCheckedTree = ({
  checkedNodes,
  permissionIdList,
}) => {
  checkedNodes.forEach((checkedNode) => {
    if (
      checkedNode.viewId &&
      !permissionIdList.includes(checkedNode.viewId)
    ) {
      permissionIdList.push(checkedNode.viewId);
    }
  });
};

export const filterTreeData = ({ treeData }) => {
  // treeData 是一棵树，过滤掉name属于 ignoreMenu 的节点
  if (!treeData || !Array.isArray(treeData)) {
    return [];
  }

  return treeData.filter(node => {
    // 如果当前节点的name在忽略列表中，则过滤掉该节点
    if (ignoreMenu.includes(node.name)) {
      return false;
    }

    // 递归处理子节点
    if (node.children && node.children.length > 0) {
      node.children = filterTreeData({ treeData: node.children });
    }

    // 保留该节点
    return true;
  });
};
