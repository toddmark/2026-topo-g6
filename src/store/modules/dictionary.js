const dictionary = {
    namespaced: true,
    state: {
        dictionaryInfo: {}
    },
    mutations: {
        SET_DICTIONARY_CACHE: (state, dictionaryInfo) => {
            state.dictionaryInfo = dictionaryInfo
        },
    },
    actions: {
        cache({ commit }, map) {
            commit('SET_DICTIONARY_CACHE', map)
        }
    }
}

export default dictionary
