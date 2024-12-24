import {
  levelOrderTraversal,
  preorderTraversal,
  postOrderTraversal,
  filterTree,
  findNodeByLevelOrder,
  getDescendantByLevelOrder,
  getPathInTree,
} from "@/utils/tree";
import { getArray, getNumber } from "@/utils/index";

const isLeafNode = ({ node }) => {
  const children = getArray(node.children);
  const ifLeafNode = children.length === 0;
  return ifLeafNode;
};

export const filterNode = ({ tree, childFilterArr, onlyShowLeafNode }) => {
  // 标记目标节点
  const markedTree = levelOrderTraversal({
    root: tree,
    cb: ({ node, parentList }) => {
      const ifLeafNode = isLeafNode({ node });

      if (ifLeafNode) {
        const nodes = [...parentList, node];
        const ifIncludes = nodes.some((node) =>
          childFilterArr.includes(node.name)
        );

        if (ifIncludes) {
          nodes.forEach((node) => {
            node._flag = true;
          });
        }
      }
    },
  });

  // 根据flag过滤节点
  let filteredTree = filterTree({
    root: markedTree,
    condition: ({ node }) => node._flag,
  });

  const leafNodes = [];
  // 先序遍历找到第一个叶子节点
  preorderTraversal({
    root: filteredTree,
    cb: ({ node }) => {
      const ifLeafNode = isLeafNode({ node });

      if (ifLeafNode) {
        leafNodes.push(node);
      }
    },
  });

  const firstLeafNode = leafNodes[0];

  if (onlyShowLeafNode) {
    filteredTree = leafNodes;
  }

  return { filteredTree, firstLeafNode, leafNodes };
};

export const checkMenu = (args = {}) => {
  const { nextMenuDom } = args;
  // 获取下一个menu中的所有节点dom
  const menuNodes = nextMenuDom.getElementsByClassName("el-cascader-node");

  Array.from(menuNodes).forEach((menuNode) => {
    const nodeLabel = menuNode.getElementsByClassName(
      "el-cascader-node__label"
    )[0];
    const arrowRight = menuNode.getElementsByClassName(
      "el-icon-arrow-right"
    )[0];
    const checkboxDom = menuNode.getElementsByClassName("el-checkbox")[0];
    const checkboxIptDom =
      checkboxDom.getElementsByClassName("el-checkbox__input")[0];

    // 叶子节点没有arrow right
    if (arrowRight) {
      arrowRight.classList.add("is-checked");
    }
    nodeLabel.classList.add("is-checked");
    checkboxDom.classList.add("is-checked");
    checkboxDom.style.pointerEvents = "none";
    checkboxIptDom.classList.add("is-checked", "is-disabled");
  });
};

export const uncheckMenu = (args = {}) => {
  const { nextMenuDom } = args;
  // 获取下一个menu中的所有节点dom
  const menuNodes = nextMenuDom.getElementsByClassName("el-cascader-node");

  Array.from(menuNodes).forEach((menuNode) => {
    const nodeLabel = menuNode.getElementsByClassName(
      "el-cascader-node__label"
    )[0];
    const arrowRight = menuNode.getElementsByClassName(
      "el-icon-arrow-right"
    )[0];
    const checkboxDom = menuNode.getElementsByClassName("el-checkbox")[0];
    const checkboxIptDom =
      checkboxDom.getElementsByClassName("el-checkbox__input")[0];

    // 叶子节点没有arrow right
    if (arrowRight) {
      arrowRight.classList.remove("is-checked");
    }
    nodeLabel.classList.remove("is-checked");
    checkboxDom.classList.remove("is-checked");
    checkboxDom.style.pointerEvents = "unset";
    checkboxIptDom.classList.remove("is-checked", "is-disabled");
  });
};

export const checkChildren = (args = {}) => {
  const { val, vm } = args;
  const lastCasValue = getArray(vm.lastCasValue);
  // true: add  false: minus
  const isAdd = val.length > lastCasValue.length;

  let value = "";

  if (isAdd) {
    // to find added value
    value = val.filter((item) => !lastCasValue.includes(item))[0];
  } else {
    // to find deleted value
    value = lastCasValue.filter((item) => !val.includes(item))[0];
  }

  const cascRef = vm.$refs["casc"];
  const clickNode = findNodeByLevelOrder({
    root: cascRef.store.nodes,
    condition: ({ node }) => node.value === value,
  });

  let checkedValue = cascRef.getCheckedNodes().map((item) => item.value);

  if (clickNode && clickNode.value && clickNode.hasChildren) {
    const dom = cascRef.$el;
    const nextMenuDom =
      dom.getElementsByClassName("el-cascader-menu")[clickNode.level];

    const allChildValue = getDescendantByLevelOrder({
      root: clickNode.children,
      cb: ({ node }) => node.value,
    });

    // 不管是新增还是删除，都需要将子节点从checkedValue中删除
    // 比如：选中网络设备时，只要checkedValue中有 network 就行，不需要其子节点switch等
    checkedValue = checkedValue.filter((item) => {
      return !allChildValue.includes(item);
    });

    // 等 element ui 组件渲染完成后，再进行设置，否则会被覆盖
    setTimeout(() => {
      if (isAdd) {
        checkMenu({ nextMenuDom });
      } else {
        uncheckMenu({ nextMenuDom });
      }
    }, 0);
  }

  return checkedValue;
};

export const checkMenuOnExpand = (args = {}) => {
  const { vm, node, root } = args;
  const cascRef = vm.$refs["casc"];
  const dom = cascRef.$el;
  const getCheckedNodes = cascRef.getCheckedNodes();
  // checkedValue: 选中值
  const checkedValue = getCheckedNodes.map((item) => item?.value);
  // 当前展开的节点值
  const currentValue = node.at(-1);
  // 当前展开的节点层级
  let level = null;
  // 获取当前选中节点的所有祖先节点
  const parentList = getPathInTree({
    root,
    cb: ({ node, level: lv }) => {
      const ifTarget = node.name === currentValue;

      if (ifTarget) {
        level = lv;
      }

      return ifTarget;
    },
  });
  // 所有祖先节点的name
  const parentValList = parentList.map((item) => item.name);
  // 当前节点value及祖先节点value组成的路径
  const path = [currentValue, ...parentValList.reverse()];
  // 路径中是否有选中的节点，如果有，那么说明当前节点及其子节点就应该是选中的
  const ifCheckedInPath = path.some((val) => checkedValue.includes(val));

  // 路径中有选中节点
  if (ifCheckedInPath) {
    vm.$nextTick(() => {
      // 获取当前节点所在menu的下一个menu
      const nextMenuDom = dom.getElementsByClassName("el-cascader-menu")[level];
      checkMenu({ nextMenuDom });
    });
  }
};

export const calcLeafNumber = ({ children }) => {
  postOrderTraversal({
    root: children,
    cb: ({ node }) => {
      const children = getArray(node.children);
      const isLeafNode = children.length === 0;

      if (!isLeafNode) {
        node.leafNumber = children.reduce((number, child) => {
          const childLeafNumber = getNumber(child.leafNumber, 1);
          number += childLeafNumber;
          return number;
        }, 0);
      }
    },
  });
};

export const calcCheckedDescendantNumber = ({ casValue, root, data }) => {
  let checkedDescendantNumber = 0;

  const parentList = getPathInTree({
    root,
    cb: ({ node }) => {
      return node.name === data.name;
    },
  });

  const hasSomeParentChecked = parentList.some((parent) => {
    const hasParentChecked = casValue.includes(parent.name);
    return hasParentChecked;
  });

  // 有祖先元素选中，那么该元素也算作选中
  if (hasSomeParentChecked) {
    postOrderTraversal({
      root: data.children,
      cb: ({ node }) => {
        const childLeafNumber = getNumber(node.leafNumber, 1);
        checkedDescendantNumber += childLeafNumber;
      },
    });
  } else {
    // 没有有祖先元素选中，那么看该元素下是否有子孙元素选中
    postOrderTraversal({
      root: data.children,
      cb: ({ node }) => {
        const hasChecked = casValue.includes(node.name);

        if (hasChecked) {
          const childLeafNumber = getNumber(node.leafNumber, 1);
          checkedDescendantNumber += childLeafNumber;
        }
      },
    });
  }

  return checkedDescendantNumber || "";
};
