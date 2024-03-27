const meta = {
    namespaced: true,
    state: {
        tree: {},
        resource: {},
        component: {},
        asset: {},
        assetTree: {},
        mmInfo: {}
    },
    mutations: {
        SET_RESOURCE_TREE: (state, tree) => {
            state.tree = tree
        },
        SET_RESOURCE_META: (state, resource) => {
            state.resource = resource
        },
        SET_COMPONENT_META: (state, component) => {
            state.component = component
        },
        SET_ASSET_META: (state, asset) => {
            state.asset = asset
        },
        SET_ASSET_TREE: (state, assetTree) => {
            state.assetTree = assetTree
        },
        SET_M_M: (state, assetTree) => {
            state.assetTree = assetTree
        },
    },
    actions: {
        cacheResourceTree({ commit }, obj) {
            commit('SET_RESOURCE_TREE', obj)
        },
        cacheResource({ commit }, obj) {
            commit('SET_RESOURCE_META', obj)
        },
        cacheComponent({ commit }, obj) {
            commit('SET_COMPONENT_META', obj)
        },
        cacheAsset({ commit }, obj) {
            commit('SET_ASSET_META', obj)
        },
        cacheAssetTree({ commit }, obj) {
            commit('SET_ASSET_TREE', obj)
        },
        cacheMM({ commit }, obj) {
            commit('SET_M_M', obj)
        },
    }
}

export default meta
