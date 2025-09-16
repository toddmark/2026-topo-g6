import Vue from 'vue'
import Router from 'vue-router'
import {getToken, setToken} from '@/utils/auth'
import {toLoginPage} from "@/utils/index";


Vue.use(Router)

import {constantRoutes} from './constant';
import userService from "@/api/userService";

/**
 * asyncRoutes
 * the routes that need to be dynamically loaded based on user roles
 */
export const asyncRoutes = [
  constantRoutes
]

const createRouter = () => {
  /**
   * constantRoutes
   * a base page that does not have permission requirements
   * all roles can be accessed
   */

  return new Router({
    // mode: 'history', // require service support
    base: "/",
    scrollBehavior: () => ({y: 0}),
    routes: constantRoutes
  })
}

let router = createRouter()

// Detail see: https://github.com/vuejs/vue-router/issues/1234#issuecomment-357941465
export function resetRouter() {
  const newRouter = createRouter()
  router.matcher = newRouter.matcher // reset router
}

router.beforeEach(async (to, from, next) => {
  const hasToken = getToken()
  const token = to.query.token
  const redirect = to.query.redirect
  const old_path = from.path
  if (token && redirect) { //url有带token且要求跳转
    if (!hasToken) { //当前未登录则尝试token登录
      const resAuth = await userService.auth(token)
      if (resAuth.status === 200) {
        setToken(resAuth.data)
      } else {
        //登录失败则转登录界面
        toLoginPage()
        return
      }
    }
    const targetPath = decodeURIComponent(redirect);
    const baseUri = `${window.location.origin}${window.location.pathname}`
    history.replaceState({}, document.title, baseUri + `#${targetPath}`)
    if (old_path === '/login') {
      location.replace(baseUri + `#${targetPath}`)
      location.reload(true)
    } else {
      router.push(targetPath);
    }
    return
  }

  if (hasToken) {
    next()
  } else {
    if (to.path === '/login') {
      // login 入口
      next()
    } else {
      // login 入口
      toLoginPage();
    }
  }
})

export default router
