const department = {
  namespaced: true,
  state: {
    departmentTree: [],
  },
  mutations: {
    SET_DEPARTMENT_TREE: (state, departmentTree) => {
      state.departmentTree = departmentTree;
    },
  },
  actions: {
    setDepartmentTree({ commit }, departmentTree) {
      return new Promise((resolve) => {
        commit("SET_DEPARTMENT_TREE", departmentTree);
        resolve();
      });
    },
  },
};

export default department;
