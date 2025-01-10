import Vue from 'vue'
import Router from 'vue-router'
import { getToken } from '@/utils/auth'
import { toLoginPage } from "@/utils/index";

Vue.use(Router)

import frame from '@/views/frame/index.vue'

/**
 * asyncRoutes
 * the routes that need to be dynamically loaded based on user roles
 */
export const asyncRoutes = [
]

const createRouter = () => {
  /**
   * constantRoutes
   * a base page that does not have permission requirements
   * all roles can be accessed
   */
  const constantRoutes = [
    {
      path: '/redirect',
      component: frame,
      hidden: true,
      children: [
        {
          path: '/redirect/:path*',
          component: () => import('@/views/redirect/index')
        }
      ]
    },
    {
      path: '/login',
      component: () => import('@/views/login/index'),
      hidden: true
    },
    {
      path: '/auth-redirect',
      component: () => import('@/views/login/auth-redirect'),
      hidden: true
    },
    {
      path: '/industrial-screen',
      component: () => import('@/app/home/industrialScreen/index.vue'),
      hidden: true
    },
    {
      path: '/widesreen/zjm',
      component: () => import('@/app/wideScreen/zjm/index.vue'),
      hidden: true
    }
  ]

  return new Router({
    // mode: 'history', // require service support
    base: "/",
    scrollBehavior: () => ({ y: 0 }),
    routes: constantRoutes
  })
}

let router = createRouter()

// Detail see: https://github.com/vuejs/vue-router/issues/1234#issuecomment-357941465
export function resetRouter() {
  const newRouter = createRouter()
  router.matcher = newRouter.matcher // reset router
}

router.beforeEach((to, from, next) => {
  const hasToken = getToken()
  if (hasToken) {
    next()
  } else {
    if(to.path === '/login') {
      // login 入口
      next()
    } else {
      // login 入口
      toLoginPage();
    }
  }
})

export default router
