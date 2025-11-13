import { getArray, } from "@/utils/index";


const resourceRule = ({
  node, level, parent,
  devMenu,
  defaultKeys,
  tableDataBackToRole,
  checkedKeys,
  defaultUnselectedMenus,
}) => {
  const children = getArray(node.children);

  let ifDefaultChecked = false;
  ifDefaultChecked = defaultKeys.includes(
    node.name
  );
  const isGroup = node.type === "group";

  let ifUnselected = defaultUnselectedMenus.includes(
    node.name
  );

  // 如果是group类型，并且没有子节点，则不显示
  if (isGroup && children.length === 0) {
    parent.children.splice(parent.children.indexOf(node), 1);
    return false;
  }

  if (ifDefaultChecked) {
    checkedKeys.push(node.id);
    // node.disabled = true;
  } else if (ifUnselected) {
    node.disabled = false;
  } else if (tableDataBackToRole.permissionIdList.includes(node.viewId)) {
    // 需要剔除 permissionIdList 中没有的，同时禁用该选择
    // node.disabled = true;
    const index = tableDataBackToRole.permissionIdList.indexOf(node.viewId);
    if (index > -1) {
      node.disabled = true;
      tableDataBackToRole.permissionIdList.splice(index, 1);
    }
  } else {
  // console.log('node', node.name, node.title, node.viewId, node.id);
    node.disabled = true;
  }

  if (children.length > 0) {
    node.disabled = children.every((child) => child.disabled);
  }

  if (node.name === "dev") {
    devMenu = node;
  }

  // 返回 devMenu 的值，以便外部可以获取到它
  return devMenu;
};

const checkResourceRoleChange = ({accountDetailList, type}) => {
  if (type !== 'resource') {
    return true;
  }
  if (type === 'resource'){
    if (accountDetailList.length ===0) {
      return false;
    }
  }
  return false;
};

export {
  resourceRule,
  checkResourceRoleChange,
}
