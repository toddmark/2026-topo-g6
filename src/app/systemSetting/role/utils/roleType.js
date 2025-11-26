import { getArray, } from "@/utils/index";


const resourceRule = ({
  node, level, parent,
  devMenu,
  defaultKeys,
  tableDataBackToRole,
  checkedKeys,
  defaultUnselectedMenus,
  linkageCheck={},
  operate='',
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
    node.disabled = true;
    const index = tableDataBackToRole.permissionIdList.indexOf(node.viewId);
    if (index < 0) {
      // 默认要求选中的，但不在权限列表，需要放入权限列表中
      tableDataBackToRole.permissionIdList.push(node.viewId);
    }
  } else if (ifUnselected) {
    const unSelected = tableDataBackToRole.permissionIdList.includes(node.viewId)
    if (unSelected) {
      // checkedKeys.push(node.id);
      // 可选未勾选，所以先把默认权限剔除掉
      const index = tableDataBackToRole.permissionIdList.indexOf(node.viewId);
      if (index > 0) {
        linkageCheck[node.name] = node.id;
        if (operate === 'add') {
          // 清理冗余权限: 可选未勾选，但是在权限列表中，新建时，需要踢掉
          tableDataBackToRole.permissionIdList.splice(index, 1);
        }
        if (operate === 'edit') {
          // 只有编辑模式中，存在权限列表的需要check，权限列表存取值有问题。roleTemplateChange 没有处理正确的权限列表，原因未知
          checkedKeys.push(node.id);
        }
      }
    } else {
      node.disabled = false;
    }
  } else if (tableDataBackToRole.permissionIdList.includes(node.viewId)) {
    // 需要剔除 permissionIdList 中没有的，同时禁用该选择
    // node.disabled = true;
    const index = tableDataBackToRole.permissionIdList.indexOf(node.viewId);
    if (index > -1) {
      node.disabled = true;
      tableDataBackToRole.permissionIdList.splice(index, 1);
    }
  } else {
    node.disabled = true;
  }

  // 当linkageCheck里面既有tool的id，也有visitKey的id时，需要禁用visitKey的node
  if (linkageCheck.hasOwnProperty('tool') && linkageCheck.hasOwnProperty('visitKey') && node.name === 'visitKey') {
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

const checkResourceRoleChange = ({accountDetailList, tableAccountSelected, type}) => {
  // true 不校验，false 触发校验
  if (accountDetailList.length === 0 || tableAccountSelected.length === 0) {
    return true;
  }

  let checkResult = true;
  // 需要校验的角色id
  const needCheckRoleIds = getArray(tableAccountSelected, []).map(item => item.id);
  for (const item of needCheckRoleIds) {
    const findItem = accountDetailList[item];
    if (!findItem) {
      throw new Error(`角色 ${item} 不存在`);
    }
    if (findItem.length > 0) {
      checkResult = !findItem.some(role => role.type !== type);
      // 已经找到需要校验的角色，并且该角色的权限类型和当前权限类型不一致,那么结束循环并给出弹窗提示
      if (checkResult === false) {
        break; // 这样会完全退出循环
      }
    }
  }
  if (type === 'resource'){
    if (accountDetailList.length ===0) {
      checkResult = false;
    }
  }
  return checkResult;
};

export {
  resourceRule,
  checkResourceRoleChange,
}
