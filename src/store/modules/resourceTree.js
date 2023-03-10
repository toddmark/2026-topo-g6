const resourceTree = {
    namespaced: true,
    state: {
        resourceInfo: {}
    },
    mutations: {
        SET_RESOURCEINFO: (state, resourceInfo) => {
            state.resourceInfo = resourceInfo
        },
    },
    actions: {
        addResourceInfo({ commit }, obj) {
            commit('SET_RESOURCEINFO', obj)
        }
    }
}

export default resourceTree
