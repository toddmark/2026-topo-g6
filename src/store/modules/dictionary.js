const dictionary = {
    namespaced: true,
    state: {
        dictionaryInfo: {}
    },
    mutations: {
        SET_DICTIONARYINFO: (state, dictionaryInfo) => {
            state.dictionaryInfo = dictionaryInfo
        },
    },
    actions: {
        addictionaryInfo({ commit }, obj) {
            commit('SET_DICTIONARYINFO', obj)
        }
    }
}

export default dictionary
