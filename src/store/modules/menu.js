const state = {
  data:[],
  navs: [],
  menus:[],
  childrenMenus: {
    index:0,
    chirldren:[],
    name:""
  },
  homeMenu: {},
  showLeftMenu: true,
  leftMenuSwitch: true,
}

const mutations = {
  SET_MENUS:(state, categories) => {
    state.categories = categories
  },
  SET_NAVS: (state, navs) => {
    state.navs = Object.assign({}, navs)
  },
  SET_MENUITEM: (state, menuItem) => {
    state.menuItem = Object.assign({}, menuItem)
  },
  SET_HOME_MENU: (state, homeMenu) => {
    state.homeMenu = homeMenu;
  },
  SET_SHOW_LEFT_MENU: (state, showLeftMenu) => {
    state.showLeftMenu = showLeftMenu
  },
  SET_LEFT_MENU_SWITCH: (state, leftMenuSwitch) => {
    state.leftMenuSwitch = leftMenuSwitch;
  },
}

const actions = {
  GetMenus({commit}, state) {
      commit('SET_MENUS', state)
  },
  setHomeMenu({ commit }, homeMenu) {
    commit('SET_HOME_MENU', homeMenu);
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
