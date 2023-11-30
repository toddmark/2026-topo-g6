
import { levelOrderTraversal } from "@/utils/tree";

export const getTreeIds = ({ root }) => {
    const ids = [];

    levelOrderTraversal({
        root,
        cb: ({ node }) => {
            ids.push(node.id);
        }
    });

    return ids;
};