const organization = {
  namespaced: true,
  state: {
    organizationTree: [],
  },
  mutations: {
    SET_ORGANIZATION_TREE: (state, organizationTree) => {
      state.organizationTree = organizationTree;
    },
  },
  actions: {
    setOrganizationTree({ commit }, organizationTree) {
      return new Promise((resolve) => {
        commit("SET_ORGANIZATION_TREE", organizationTree);
        resolve();
      });
    },
  },
};

export default organization;
