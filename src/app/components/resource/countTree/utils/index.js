import { filterTree } from "@/utils/tree";
import { getArray } from "@/utils/index";

const getPermissionTemp = (args = {}) => {
  const { vm } = args;
  const ps = vm.$store.getters.permissions;
  const temp = {};
  for (let p of ps) {
    temp[p] = true;
  }
  return temp;
};

// 获取过滤后的树数据
export const getFilterTreeData = (args = {}) => {
  const { root, hideZeroLeafNode, vm, ignore } = args;
  const temp = getPermissionTemp({ vm });

  const filteredTree = filterTree({
    root,
    ifDeleteEmptyChildren: false,
    condition: ({ node, level, parent }) => {
      // 如果该节点被设置为隐藏
      const isIgnore = ignore.some((item) => {
        return item.toUpperCase() === node.name.toUpperCase();
      });

      if (isIgnore) {
        return false;
      }

      // 如果该节点的父节点被设置为隐藏子节点
      if (parent?.settings?.hidden) {
        return false;
      } else if (
        temp["cmdb:resource:" + node.name + ":view"] ||
        vm.$ifLikeAdministrator()
      ) {
        // 有权限
        // 如果是第一层，直接返回true
        if (level === 1) {
          return true;
        } else {
          if (node.count > 0 || !hideZeroLeafNode || node.name === "Subnet") {
            return true;
          } else {
            return false;
          }
        }
      } else {
        return false;
      }
    },
  });

  return filteredTree;
};

export const updateTree = (args = {}) => {
  let oldTree = getArray(args.oldTree);
  let newTree = getArray(args.newTree);

  // 如果旧树为空，直接将新树复制到旧树
  if (oldTree.length === 0) {
    oldTree.splice(0, 0, ...newTree);
    return;
  }

  // 如果新树为空，清空旧树
  if (!newTree || newTree.length === 0) {
    oldTree.splice(0, oldTree.length);
    return;
  }

  // 获取所有节点的name用于比较
  const oldNames = oldTree.map((node) => node.name) || [];
  const newNames = newTree.map((node) => node.name) || [];

  // 找出需要删除和新增的节点
  const nodesToRemove = oldNames.filter((name) => !newNames.includes(name));
  const nodesToAdd = newNames.filter((name) => !oldNames.includes(name));

  // 1. 先删除旧树中不存在的节点
  for (let i = oldTree.length - 1; i >= 0; i--) {
    if (nodesToRemove.includes(oldTree[i].name)) {
      oldTree.splice(i, 1);
    }
  }

  // 2. 添加新节点到旧树
  nodesToAdd.forEach((nodeName) => {
    const newNode = newTree.find((node) => node.name === nodeName);
    if (newNode) {
      oldTree.push(JSON.parse(JSON.stringify(newNode)));
    }
  });

  // 3. 更新现有节点及其子节点
  oldTree.forEach((oldNode, index) => {
    const newNode = newTree.find((node) => node.name === oldNode.name);
    if (newNode) {
      // 保留当前节点的状态
      const expanded = oldNode.expanded;
      const checked = oldNode.checked;
      const selected = oldNode.selected;
      const show = oldNode.show;

      // 使用新节点的属性更新旧节点
      Object.assign(oldNode, newNode);

      // 恢复之前的状态
      oldNode.expanded = expanded;
      oldNode.checked = checked;
      oldNode.selected = selected;
      oldNode.show = show;

      // 递归处理子节点
      if (
        oldNode.children &&
        oldNode.children.length > 0 &&
        newNode.children &&
        newNode.children.length > 0
      ) {
        // 如果新旧节点都有子节点，则递归处理子节点
        updateTree(oldNode.children, newNode.children);
      } else if (newNode.children && newNode.children.length > 0) {
        // 如果旧节点没有子节点，但新节点有，则直接添加
        oldNode.children = JSON.parse(JSON.stringify(newNode.children));
      } else if (oldNode.children && oldNode.children.length > 0) {
        // 如果新节点没有子节点，但旧节点有，则清空
        oldNode.children.splice(0, oldNode.children.length);
      }
    }
  });
};
