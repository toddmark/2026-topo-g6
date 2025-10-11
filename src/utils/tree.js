/**
 * @description 层序遍历，遍历时调用cb
 * @param {Array|Object} options.root 根节点，或者是包含根节点的数组
 * @param {Function} cb 层序遍历节点的回调
 * @returns {Array|Object}
 */

export const levelOrderTraversal = ({
  root,
  cb,
  rootLevel = 1,
  children = "children",
} = {}) => {
  // 空树,直接返回
  if (!root) return;

  const rootIsArray = Array.isArray(root);
  const arrayRoot = rootIsArray ? root : [root];

  // 队列维护树的每层节点
  const queue = [];
  arrayRoot.forEach((node) => {
    // 将根节点和他所对应的层数入队列
    queue.push({ node, level: rootLevel, parent: null, parentList: [] });
  });

  // 循环队列
  while (queue.length) {
    // 出队
    const { node, level, parentList, parent } = queue.shift();
    // 调用回调
    const breakLoop =
      typeof cb === "function" && cb({ node, level, parentList, parent });

    if (breakLoop) break;

    if (Array.isArray(node[children]) && node[children].length) {
      const parent = node;
      node[children].forEach((node) => {
        queue.push({
          node,
          level: level + 1,
          parent,
          parentList: [parent, ...parentList],
        });
      });
    }
  }

  return root;
};

// 后序遍历函数
export const postOrderTraversal = ({ root, cb, rootLevel = 1 } = {}) => {
  if (!root) return; // 如果根节点为空，直接返回

  const rootIsArray = Array.isArray(root);
  const arrayRoot = rootIsArray ? root : [root];

  const stack = []; // 使用一个栈来辅助迭代
  arrayRoot.forEach((node) => {
    // 将根节点和他所对应的层数入队列
    stack.push({ node, level: rootLevel });
  });

  const visited = new Set(); // 使用一个集合来记录已访问过的节点

  while (stack.length > 0) {
    const { node, level, parent } = stack[stack.length - 1];

    // 如果当前节点的所有子节点都已经访问过，则输出当前节点的值，并将当前节点出栈
    if (
      !node.children ||
      node.children.length === 0 ||
      node.children.every((child) => visited.has(child))
    ) {
      // 调用回调
      const breakLoop = typeof cb === "function" && cb({ node, level, parent });

      if (breakLoop) break;

      stack.pop();
      visited.add(node);
    } else {
      // 否则，将当前节点的未访问过的子节点入栈
      for (const child of node.children) {
        if (!visited.has(child)) {
          stack.push({ node: child, level: level + 1, parent: node });
        }
      }
    }
  }

  return root;
};

// 先序遍历函数
export const preorderTraversal = ({ root, cb, rootLevel = 1 } = {}) => {
  if (!root) return; // 如果根节点为空，直接返回

  const rootIsArray = Array.isArray(root);
  const arrayRoot = rootIsArray ? root : [root];

  const stack = []; // 使用一个栈来辅助迭代
  // 将当前节点的子节点逆序压入栈中
  for (let i = arrayRoot.length - 1; i >= 0; i--) {
    const node = arrayRoot[i];
    // 将根节点和他所对应的层数入队列
    stack.push({ node, level: rootLevel, parent: null, parentList: [] });
  }

  while (stack.length > 0) {
    const { node, level, parent, parentList } = stack.pop();
    const breakLoop =
      typeof cb === "function" && cb({ node, level, parent, parentList });

    if (breakLoop) break;

    const children = Array.isArray(node.children) ? node.children : [];
    // 将当前节点的子节点逆序压入栈中
    for (let i = children.length - 1; i >= 0; i--) {
      const parent = node;
      const child = children[i];
      stack.push({
        node: child,
        level: level + 1,
        parent,
        parentList: [...parentList, parent],
      });
    }
  }

  return root;
};

// 拷贝树
export const handleFilterData = ({
  root,
  cb = () => true,
  children = [],
  level = 1,
}) => {
  // 空树,直接返回
  if (!root) return;

  const rootIsArray = Array.isArray(root);
  const arrayRoot = rootIsArray ? root : [root];

  arrayRoot.forEach((node) => {
    const filterResult = typeof cb === "function" ? cb({ node, level }) : true;

    if (filterResult) {
      // 筛选条件
      const newNode = {
        ...node,
        children: [],
      };
      children.push(newNode);
      node.children?.length &&
        handleFilterData({
          root: node.children,
          cb,
          children: newNode.children,
          level: level + 1,
        });
    }
  });

  return children;
};

export const flatTree = ({ tree }) => {
  let res = [];
  tree.forEach((el) => {
    res.push(el);
    el.children && res.push(...flatTree({ tree: el.children }));
  });
  return res;
};

export const filterTree = ({
  root,
  condition = () => true,
  rootLevel = 1,
  ifDeleteEmptyChildren = true,
}) => {
  if (!root) return null;

  const rootIsArray = Array.isArray(root);
  const arrayRoot = rootIsArray ? root : [root];
  const copy = ({ node = {} } = {}) => {
    const copiedNode = { ...node };
    copiedNode.children = [];
    return copiedNode;
  };

  const stack = []; // 使用一个栈来辅助迭代
  let filteredTree = null;
  const filteredStack = [];

  for (let i = arrayRoot.length - 1; i >= 0; i--) {
    const node = arrayRoot[i];
    if (condition({ node, level: rootLevel })) {
      // 将根节点和他所对应的层数入队列
      stack.push({ node, level: rootLevel });

      const filteredNode = copy({ node });
      filteredStack.push({ node: filteredNode, level: rootLevel });

      if (rootIsArray) {
        if (!filteredTree) {
          filteredTree = [];
        }
        filteredTree.unshift(filteredNode);
      } else {
        filteredTree = filteredNode;
      }
    }
  }

  while (stack.length > 0) {
    let { node, level, parent } = stack.pop();
    let { node: filteredNode } = filteredStack.pop();

    if (node?.children?.length) {
      for (let i = node.children.length - 1; i >= 0; i--) {
        const child = node.children[i];
        if (condition({ node: child, level: level + 1, parent: node })) {
          const newChild = copy({ node: child });
          filteredNode.children.unshift(newChild);
          filteredStack.push({
            node: newChild,
            level: level + 1,
            parent: filteredNode,
          });
          stack.push({ node: child, level: level + 1, parent: node });
        }
      }
    }

    if (ifDeleteEmptyChildren) {
      // 在这里检查是否需要删除空的 children 属性
      if (filteredNode?.children?.length === 0) {
        delete filteredNode.children;
      }
    }
  }

  return filteredTree;
};

// 标记节点的层级
export const markNodeLevel = ({ root }) =>
  levelOrderTraversal({
    root,
    cb: ({ node, level }) => {
      node.level = level;
    },
  });

// 根据层序遍历tree
export const findNodeByLevelOrder = ({ root, condition }) => {
  let target = null;

  levelOrderTraversal({
    root,
    cb: (...args) => {
      const [{ node }] = args;
      const result = condition(...args);

      if (result) {
        target = node;
      }

      return result;
    },
  });

  return target;
};

// 根据层序顺序获取所有子孙
export const getDescendantByLevelOrder = ({ root, cb }) => {
  const descendant = [];

  levelOrderTraversal({
    root,
    cb: (...args) => {
      const result = cb(...args);

      descendant.push(result);
    },
  });

  return descendant;
};

// 获取所所有叶子节点
export const getAllLeafNodes = ({
  root,
  format = (node) => node,
  children = "children",
}) => {
  const leafNodes = [];

  levelOrderTraversal({
    root,
    children,
    cb: ({ node }) => {
      if (!node[children] || node[children].length === 0) {
        const formatData = format(node);

        if (formatData != null) {
          leafNodes.push(formatData);
        }
      }
    },
  });

  return leafNodes;
};

// 获取第一个叶子节点
export const getFirstLeafNode = ({
  root,
  format = (node) => node,
  children = "children",
}) => {
  let firstLeafNode = null;

  preorderTraversal({
    root,
    children,
    cb: ({ node }) => {
      if (!node[children] || node[children].length === 0) {
        const formatData = format(node);

        if (formatData != null) {
          firstLeafNode = formatData;
          return true;
        }
      }
    },
  });

  return firstLeafNode;
};

export const getPathInTree = ({ root, cb }) => {
  let path = null;

  preorderTraversal({
    root,
    cb: (...args) => {
      const [{ parentList }] = args;
      const result = cb(...args);

      if (result) {
        path = parentList;
      }

      return result;
    },
  });

  return path;
};

export const getLeafPathInTree = ({ root, cb }) => {
  let path = null;

  preorderTraversal({
    root,
    cb: (...args) => {
      const [{ parentList, node }] = args;
      const result = cb(...args);

      if (result) {
        path = [...parentList, node];
      }

      return result;
    },
  });

  return path;
};
