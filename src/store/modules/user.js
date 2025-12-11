import userService from '@/api/userService'
import { getToken, setToken, removeToken } from '@/utils/auth'
import websocket from "@/utils/websocket.js";
import { toLoginPage } from "@/utils/index";

let loadingCount = false;

const state = {
  token: getToken(),
  name: '',
  avatar: '',
  permissions: '',
  roles: [],
  userInfo: '',
  accountMap: '',
  accountsCache: {},
  messageCount: 0,
}

const mutations = {
  SET_TOKEN: (state, token) => {
    state.token = token
  },
  SET_PERMISSIONS: (state, permissions) => {
    state.permissions = permissions
  },
  SET_NAME: (state, name) => {
    state.name = name
  },
  SET_AVATAR: (state, avatar) => {
    state.avatar = avatar
  },
  SET_ROLES: (state, roles) => {
    state.roles = roles
  },
  SET_USERINFO: (state, userInfo) => {
    state.userInfo = userInfo
  },
  SET_ACCOUNT_MAP: (state, accountMap) => {
    state.accountMap = accountMap
  },
  SET_ACCOUNTS_CACHE: (state, accountsCache) => {
    state.accountsCache = accountsCache
  },
  SET_MESSAGE_COUNT: (state, count) => {
    state.messageCount = count;
  },
}

const actions = {
  // user login
  userLogin({ commit }, userInfo) {
    const { name, password } = userInfo
    return new Promise((resolve, reject) => {
      const form = new FormData()
      form.append('name', name.trim())
      form.append('password', password)
      userService.login(form).then(response => {
        if(response.status === 200) {
          const token = response.data
          commit('SET_TOKEN', token)
          setToken(token)
          resolve()
        } else {
          reject({
            code: response.status,
            msg: response.message
          })
        }
      })
    })
  },

  // get user info
  getUserInfo({ commit, state, dispatch }) {
    return new Promise((resolve, reject) => {
      userService.getInfo().then(response => {
        const { data } = response

        if (!data) {
          reject('Verification failed, please Login again.')
          dispatch('userLogout').then(() => {
            toLoginPage();
          });
        }

        const { roles, name, avatar, permissions } = data

        // roles must be a non-empty array
        // if (!roles || roles.length <= 0) {
        //   reject('getInfo: roles must be a non-null array!')
        // }

        commit('SET_ROLES', roles)
        commit('SET_NAME', name)
        commit('SET_USERINFO', data)
        // commit('SET_AVATAR', avatar)
        // commit('SET_PERMISSIONS', permissions)
        dispatch('permission/addPermissions', permissions, { root: true })
        resolve(data)
      }).catch(error => {
        console.log('getUserInfo error:', error);
        reject(error)
      })
    })
  },

  // user logout
  userLogout({ dispatch }) {
    return new Promise((resolve, reject) => {
      userService.logout().then(() => {
        dispatch('clearOnLogout').then(() => {
          resolve()
        })
      }).catch(error => {
        reject(error)
      })
    })
  },

  clearOnLogout({ commit, dispatch }) {
    return new Promise((resolve) => {
      window.localStorage.removeItem("currentTopoNode");
      commit('SET_TOKEN', '')
      commit('SET_USERINFO', '')
      removeToken()
      // resetRouter()
      // reset visited views and cached views
      // to fixed https://github.com/PanJiaChen/vue-element-admin/issues/2485
      dispatch('tagsView/delAllViews', null, { root: true })
      websocket.close()
      resolve();
    })
  },

  // remove token
  resetToken({ commit }) {
    return new Promise(resolve => {
      commit('SET_TOKEN', '')
      commit('SET_ROLES', [])
      removeToken()
      resolve()
    })
  },

  setAccountMap({ commit }, accountMap) {
    return new Promise(resolve => {
      commit('SET_ACCOUNT_MAP', accountMap)
      resolve()
    })
  },

  setAccountsCache({ commit }, accountsCache) {
    return new Promise(resolve => {
      commit('SET_ACCOUNTS_CACHE', accountsCache)
      resolve()
    })
  },

  async getMessageCount({ commit }) {
    if (loadingCount) return;

    loadingCount = true;

    try {
      const res = await userService.getMessageCount();

      if (res.status === 200) {
        if (typeof res.data === "number") {
          commit("SET_MESSAGE_COUNT", res.data);
        }
      } else {
        console.log(res);
      }
    } catch (err) {
      console.error(err);
    }

    loadingCount = false;
  },
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
