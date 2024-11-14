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
    const nextMenu =
      dom.getElementsByClassName("el-cascader-menu")[clickNode.level];
    const nextMenuNodes = nextMenu.getElementsByClassName("el-cascader-node");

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
      Array.from(nextMenuNodes).forEach((nextMenuNode) => {
        const labelDom = nextMenuNode.getElementsByClassName("el-checkbox")[0];
        const spanDom =
          nextMenuNode.getElementsByClassName("el-checkbox__input")[0];

        if (isAdd) {
          labelDom.classList.add("is-checked");
          labelDom.style.pointerEvents = "none";
          spanDom.classList.add("is-checked", "is-disabled");
        } else {
          labelDom.classList.remove("is-checked");
          labelDom.style.pointerEvents = "unset";
          spanDom.classList.remove("is-checked", "is-disabled");
        }
      });
    }, 0);
  }

  return checkedValue;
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
