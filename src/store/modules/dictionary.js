const dictionary = {
  namespaced: true,
  state: {
    dictionaryInfo: {}
  },
  mutations: {
    INIT_DICTIONARY_CACHE: (state, dictionaryInfo) => {
      state.dictionaryInfo = dictionaryInfo
    },
    //添加或更新一个数据字典
    UPDATE_DICTIONARY_CACHE: (state, dic) => {
      state.dictionaryInfo[dic.name] = dic
    },
  },
  actions: {
    initCache({commit}, map) {
      commit('INIT_DICTIONARY_CACHE', map)
    },
    updateCache({commit}, dic) {
      commit('UPDATE_DICTIONARY_CACHE', dic)
    }
  }
}

export default dictionary
