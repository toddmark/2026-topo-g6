/**
 * @description 层序遍历，遍历时调用cb
 * @param {Array|Object} options.root 根节点，或者是包含根节点的数组
 * @param {Function} cb 层序遍历节点的回调
 * @returns {Array|Object}
 */

export const levelOrderTraversal = ({ root, cb, rootLevel = 1 } = {}) => {
    // 空树,直接返回
    if (!root) return;

    const rootIsArray = Array.isArray(root);

    if (rootIsArray) {
        root = root[0];
    }

    // 队列维护树的每层节点
    const queue = [];
    // 将根节点和他所对应的层数入队列
    queue.push({ node: root, level: rootLevel });

    // 循环队列
    while (queue.length) {
        // 出队
        const { node, level } = queue.shift();
        // 调用回调
        typeof cb === "function" && cb({ node, level });

        if (Array.isArray(node.children) && node.children.length) {
            node.children.forEach((node) => {
                queue.push({ node, level: level + 1 });
            })
        }
    }

    const result = rootIsArray ? [root] : root;

    return result;
};

// 标记节点的层级
export const markNodeLevel = ({ root }) =>
    levelOrderTraversal({
        root,
        cb: ({ node, level }) => {
            node.level = level;
        }
    });