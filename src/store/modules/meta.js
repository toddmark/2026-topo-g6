const meta = {
    namespaced: true,
    state: {
        resource: {},
        component: {}
    },
    mutations: {
        SET_RESOURCE_META: (state, resource) => {
            state.resource = resource
        },
        SET_COMPONENT_META: (state, component) => {
            state.component = component
        },
    },
    actions: {
        cacheResource({ commit }, obj) {
            commit('SET_RESOURCE_META', obj)
        },
        cacheComponent({ commit }, obj) {
            commit('SET_COMPONENT_META', obj)
        }
    }
}

export default meta
