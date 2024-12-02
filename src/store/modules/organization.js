import orgService from "@/api/systemSetting/org/orgService";
import { getArray } from "@/utils/index";
import { levelOrderTraversal } from "@/utils/tree.js";

const organization = {
  namespaced: true,
  state: {
    organizationTree: [],
  },
  mutations: {
    SET_ORGANIZATION_TREE: (state, organizationTree) => {
      organizationTree = levelOrderTraversal({
        root: organizationTree,
        cb: ({ node, level }) => {
          node.level = level;
          const children = getArray(node.children);

          if (children.length === 0) {
            delete node.children;
          }
        },
      });

      state.organizationTree = organizationTree;
    },
  },
  actions: {
    queryOrganizationTree({ commit }) {
      return new Promise((resolve, reject) => {
        orgService
          .queryOrgTree()
          .then((res) => {
            if (res.status == 200) {
              const organizationTree = getArray(res.data);
              commit("SET_ORGANIZATION_TREE", organizationTree);
              resolve(true);
            } else {
              reject(res.message);
            }
          })
          .catch((err) => {
            reject(err);
          });
      });
    },
  },
};

export default organization;
