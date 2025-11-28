import { getArray, } from "@/utils/index";


/**
 * 资源角色规则处理函数
 * 用于处理资源限定角色类型的菜单节点规则，包括节点的选中状态、禁用状态等
 * @param {Object} options - 配置选项
 * @param {Object} options.node - 当前处理的菜单节点
 * @param {number} options.level - 节点层级
 * @param {Object} options.parent - 父级节点
 * @param {Object} options.devMenu - 开发菜单节点引用
 * @param {Array<string>} options.defaultKeys - 默认选中的菜单名称列表
 * @param {Object} options.tableDataBackToRole - 角色数据对象，包含权限ID列表等
 * @param {Array} options.checkedKeys - 已选中的节点ID列表
 * @param {Array<string>} options.defaultUnselectedMenus - 默认不选中的菜单名称列表
 * @param {Object} options.linkageCheck - 联动检查对象，用于记录需要联动处理的节点
 * @param {string} options.operate - 操作类型，'add'表示新增，'edit'表示编辑
 * @returns {Object} 更新后的devMenu节点
 */
const resourceRule = ({
  node, level, parent,
  devMenu,
  defaultKeys,
  tableDataBackToRole,
  checkedKeys,
  defaultUnselectedMenus,
  linkageCheck = {},
  operate = '',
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
    if (parent) {
      parent.children.splice(parent.children.indexOf(node), 1);
    }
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
        if (operate === 'add') {
          // 删除mib
          tableDataBackToRole.permissionIdList.splice(index, 1);
        }
        if (operate === 'edit') {
          checkedKeys.push(node.id);
        }
        linkageCheck[node.name] = node.id;
      } else {
        tableDataBackToRole.permissionIdList.splice(index, 1);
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

  // 使用抽象函数处理节点禁用规则
  applyNodeDisableRules(node, linkageCheck);

  if (children.length > 0) {
    node.disabled = children.every((child) => child.disabled);
  }

  if (node.name === "dev") {
    devMenu = node;
  }

  // 返回 devMenu 的值，以便外部可以获取到它
  return devMenu;
};

/**
 * 应用节点禁用规则
 * @param {Object} node - 当前节点
 * @param {Object} linkageCheck - 联动检查对象
 */
const isArraySubset = (arr1, arr2) => {
  // 判断arr1是否是arr2的子集
  return arr1.every(element => arr2.includes(element));
};
const applyNodeDisableRules = (node, linkageCheck) => {
  // 当linkageCheck里面既有tool的id，也有visitKey的id时，需要禁用visitKey的node
  const allVisitKeyLinks = [...visitKeyLinkage[1], ...visitKeyLinkage[0]];
  const linkageCheckKeys = Object.keys(linkageCheck);
  if (isArraySubset(linkageCheckKeys , allVisitKeyLinks) && linkageCheck.hasOwnProperty('visitKey') && node.name === 'visitKey') {
    if (linkageCheckKeys.length === 1 && linkageCheck.hasOwnProperty('visitKey')) {
      // 如果只选中了访问凭据，没有联动命中 啥也不做
    } else {
      node.disabled = true;
    }
  }

  // 可以在此处添加更多的节点禁用规则
  // 例如：
  // if (linkageCheck.hasOwnProperty('someOtherKey') && node.name === 'someNodeName') {
  //   node.disabled = true;
  // }
};

const checkResourceRoleChange = ({ accountDetailList, tableAccountSelected, type }) => {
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
  if (type === 'resource') {
    if (accountDetailList.length === 0) {
      checkResult = false;
    }
  }
  return checkResult;
}

//  [访问凭据] 联动 [工具栏，设备管控, mib]
//  [[被联动值],[联动值]]
const visitKeyLinkage = [['visitKey'], ['tool', 'monitorDevice', 'mib']];
const resourceRoleSpecialChange = ({ data, checks, menuTreeData, refMenuTree, permissionIdList }) => {
  /**
   * 遍历 menuTreeData 中的树结构，找到 name === 'tool' 的节点， 当checks 为 true 时，将找到的节点 disabled 改为 true,
   * 同时选中访问凭据菜单 data.name === "visitKey"，并且访问凭据置为只读，
   * 只读通过disabled 实现，选中通过  $refs.menutree.setCheckedKeys 设置
   * 当取消勾选工具管理菜单时，访问凭据取消只读
   */

  // 遍历 menuTreeData 查找 name === 'tool' 的节点
  const traverse = (nodes) => {
    if (!nodes || !Array.isArray(nodes)) return null;

    for (const node of nodes) {
      // 工具管理，设备管控
      if (visitKeyLinkage[1].includes(node.name)) {
        // 当checks为true时，将tool节点disabled改为true
        if (checks) {
          // node.disabled = true;

          // 同时选中访问凭据菜单 data.name === "visitKey"
          // 并且访问凭据置为只读
          selectAndDisableVisitKey({ data, menuTreeData, refMenuTree, permissionIdList });
        } else {
          // 当取消勾选工具管理菜单时，访问凭据取消只读
          // node.disabled = false;
          if (data.name !== 'ciSetting') {
            enableVisitKey({ menuTreeData });
          }
        }
        break;
      }

      // 递归遍历子节点
      if (node.children && node.children.length > 0) {
        traverse(node.children);
      }
    }
  };

  traverse(menuTreeData);
};

// 辅助方法：选中并禁用访问凭据菜单
const selectAndDisableVisitKey = ({ data, menuTreeData, refMenuTree, permissionIdList }) => {
  const traverse = (nodes) => {
    if (!nodes || !Array.isArray(nodes)) return null;

    for (const node of nodes) {
      if (node.name === 'visitKey' && visitKeyLinkage[1].includes(data.name)) {
        // 只有当访问凭据菜单被联动选中时，才禁用它
        // if (data.name !== 'visitKey') {
        // 设置访问凭据菜单为只读（disabled）
        node.disabled = true;
        // }

        // 选中访问凭据菜单
        if (node.id && refMenuTree) {
          const checkedKeys = refMenuTree.getCheckedKeys();
          if (!checkedKeys.includes(node.id)) {
            checkedKeys.push(node.id);
            refMenuTree.setCheckedKeys(checkedKeys);
          }
        }

        // 如果有viewId，也加入权限列表
        if (node.viewId && !permissionIdList.includes(node.viewId)) {
          permissionIdList.push(node.viewId);
        }
        break;
      }

      // 递归遍历子节点
      if (node.children && node.children.length > 0) {
        traverse(node.children);
      }
    }
  };

  traverse(menuTreeData);
};

// 辅助方法：启用访问凭据菜单（取消只读）
const enableVisitKey = ({ menuTreeData }) => {
  const traverse = (nodes) => {
    if (!nodes || !Array.isArray(nodes)) return null;

    for (const node of nodes) {
      if (node.name === 'visitKey') {
        // 取消访问凭据菜单的只读状态
        node.disabled = false;
        break;
      }

      // 递归遍历子节点
      if (node.children && node.children.length > 0) {
        traverse(node.children);
      }
    }
  };

  traverse(menuTreeData);
};

const validateOnSave = ({params, vm}) => {
  let validateResult = true;
  if (params.type === 'resource') {
    if (params.resourceIds.length ===0) {
      vm.$errorTip("权限信息-权限-资源-不能为空")
      validateResult =  false;
    }
    params.resourceIds = params.resourceIds.join(",");
  }
  return validateResult;
}

export {
  resourceRule,
  checkResourceRoleChange,
  resourceRoleSpecialChange,
  validateOnSave,
}
