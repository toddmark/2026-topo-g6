import { levelOrderTraversal } from "@/utils/tree";

export const getTreeIds = ({ root }) => {
  const ids = [];

  levelOrderTraversal({
    root,
    cb: ({ node }) => {
      ids.push(node.id);
    },
  });

  return ids;
};

export const isNotIgnore = (args = {}) => {
  const { ignore, metaClass } = args;
  const isIgnore = ignore.some((item) => {
    return item.toUpperCase() === metaClass.toUpperCase();
  });
  const isNotIgnore = !isIgnore;

  return isNotIgnore;
};
