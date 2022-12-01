const state = {
  data:[],
  childrenMenus: {
    index:0,
    chirldren:[],
    name:""
  }
}

const mutations = {
  SET_MENU:(state, categories) => {
    console.log(categories,"store.menus的原始菜单结构")
    state.categories = categories
  }
}

const actions = {
  GetMenus({commit}, state) {
      commit('SET_MENU', state)
  },
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
