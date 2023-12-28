import Cookies from 'js-cookie'

const state = {
  sidebar: {
    opened: Cookies.get('sidebarStatus') ? !!+Cookies.get('sidebarStatus') : true,
    withoutAnimation: false
  },
  device: 'desktop',
  size: Cookies.get('size') || 'medium',
  showDialog: false,
  theme: window.localStorage.getItem('theme') || 'dark',
  dialog: 0
}

const mutations = {
  TOGGLE_SIDEBAR: state => {
    state.sidebar.opened = !state.sidebar.opened
    state.sidebar.withoutAnimation = false
    if (state.sidebar.opened) {
      Cookies.set('sidebarStatus', 1)
    } else {
      Cookies.set('sidebarStatus', 0)
    }
  },
  CLOSE_SIDEBAR: (state, withoutAnimation) => {
    Cookies.set('sidebarStatus', 0)
    state.sidebar.opened = false
    state.sidebar.withoutAnimation = withoutAnimation
  },
  TOGGLE_DEVICE: (state, device) => {
    state.device = device
  },
  SET_SIZE: (state, size) => {
    state.size = size
    Cookies.set('size', size)
  },
  SET_THEME: (state, theme) => {
    state.theme = theme;
  },
  SET_DIALOG: (state, dialog) => {
    if(dialog){
      state.dialog ++ ;
    }else{
      if (state.dialog > 0) {
        state.dialog -- ;
      }
    }
  },
  RESET_DIALOG: (state) => {
    state.dialog = 0;
  },
}

const actions = {
  toggleSideBar({ commit }) {
    commit('TOGGLE_SIDEBAR')
  },
  closeSideBar({ commit }, { withoutAnimation }) {
    commit('CLOSE_SIDEBAR', withoutAnimation)
  },
  toggleDevice({ commit }, device) {
    commit('TOGGLE_DEVICE', device)
  },
  setSize({ commit }, size) {
    commit('SET_SIZE', size)
  },
  setTheme({ commit }, theme) {
    commit('SET_THEME', theme)
  },
  setDialog({ commit }, dialog) {
    commit('SET_DIALOG', dialog)
  },
  resetDialog({ commit }) {
    commit('RESET_DIALOG')
  },
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
