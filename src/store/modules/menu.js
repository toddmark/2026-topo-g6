const state = {
  data:[],
  navs: [],
  menuItem: null,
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
  },
  SET_NAVS: (state, navs) => {
    state.navs = Object.assign({}, navs)
  },
  SET_MENUITEM: (state, menuItem) => {
    state.menuItem = Object.assign({}, menuItem)
  }
}

const actions = {
  GetMenus({commit}, state) {
      commit('SET_MENU', state)
  },
  SET_MENU_ITEM({commit}, menuItem) {
    commit('SET_MENUITEM', menuItem)
  },
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
