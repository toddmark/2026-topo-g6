const state = {
  permissions: []
}

const mutations = {
  SET_PERMISSIONS: (state, permissions) => {
    state.permissions = permissions
  }
}

const actions = {
  addPermissions({ commit }, permissions) {
    commit('SET_PERMISSIONS', permissions)
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
