import { levelOrderTraversal } from "@/utils/tree";

const isNameExist = ({ root, name }) => {
  let ifNameExist = false;

  levelOrderTraversal({
    root,
    cb: ({ node }) => {
      ifNameExist = node.name === name;
      return ifNameExist;
    },
  });

  return ifNameExist;
};

export const nameValidator = ({ value, callback, vm }) => {
  const { treeData } = vm;
  const ifNameExist = isNameExist({ root: treeData, name: value });

  if (ifNameExist) {
    callback("类型标识不能重复");
  } else {
    callback();
  }
};
