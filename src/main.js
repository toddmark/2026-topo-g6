//生产环境屏蔽控制台输出
if (process.env.NODE_ENV === 'production') {
  console.log = () => {}
  console.info = () => {}
  console.warn = () => {}
  console.debug = () => {}
}

import Element from "element-ui";
import Vue from "vue";
import "normalize.css/normalize.css";

import Hite from "@/components/hite";
import Template from "@/components/template";
import keepAlive from "@/components/element-admin/KeepAlive";
import "@/app/form/material/loader.js";
import "@/utils/tableMismatch.js";
import "@/app/components/monaco/utils/zh-hans.js";

/** dirctive start **/
import elDragDialog from "@/directive/el-drag-dialog";
import permission from "@/directive/permission";
import filterEmoji from "@/directive/filterEmoji";
Vue.use(elDragDialog);
Vue.use(permission);
Vue.use(filterEmoji);
/** dirctive end **/

import "@/utils/checkAutoplaySupport";

Vue.use(Element, { size: "mini", zIndex: 3000 });
Vue.use(Hite);
Vue.use(Template);

Vue.component('keep-alive', keepAlive);

import "@/styles/index.scss"; // global css

import App from "./App.vue";

import router from "./router";
import '@/styles/theme/index.scss';
import "./mixins";

import "./icons"; // icon
import "./utils/error-log"; // error log
import { getQueryObject } from "./utils"; // error log

import * as filters from "./filters"; // global filters
import { getToken, setToken } from '@/utils/auth'
import category from "@/api/category.js";
import server from "@/api/server.js";
import cacheService from "@/api/cacheService.js";
import accountService from "@/api/systemSetting/account/accountService";

import store from "@/store/index.js";
import userService from "@/api/userService";
import tools from '@/utils/tools'
import Fragment from 'vue-fragment'
import Contextmenu from "vue-contextmenujs"
import vueProtoFuns from "@/utils/vueProtoFuns"
import Config from "@/api/server.js";

Vue.use(Fragment.Plugin)
Vue.use(Contextmenu);
Vue.use(tools)

for(const [name, func] of Object.entries(vueProtoFuns)) {
  Vue.prototype[name] = func
}

Object.keys(filters).forEach((key) => {
  Vue.filter(key, filters[key]);
});

Vue.config.productionTip = false;

Date.prototype.format = function (fmt) {
  var o = {
    "M+": this.getMonth() + 1, //月份
    "d+": this.getDate(), //日
    "h+": this.getHours() % 12 == 0 ? 12 : this.getHours() % 12, //小时
    "H+": this.getHours(), //小时
    "m+": this.getMinutes(), //分
    "s+": this.getSeconds(), //秒
    "q+": Math.floor((this.getMonth() + 3) / 3), //季度
    S: this.getMilliseconds(), //毫秒
  };
  if (/(y+)/.test(fmt))
    fmt = fmt.replace(
      RegExp.$1,
      (this.getFullYear() + "").substr(4 - RegExp.$1.length)
    );
  for (var k in o)
    if (new RegExp("(" + k + ")").test(fmt))
      fmt = fmt.replace(
        RegExp.$1,
        RegExp.$1.length == 1 ? o[k] : ("00" + o[k]).substr(("" + o[k]).length)
      );
  return fmt;
};

init();

function getOtherQuery(query) {
  return Object.keys(query).reduce((acc, cur) => {
    if (cur !== 'redirect') {
      acc[cur] = query[cur]
    }
    return acc
  }, {})
}

async function initConfig () {
  await server.init(); // 系统配置，必须先执行
  Vue.prototype.$$hiteConfig = store.state.app.config;
}

async function init() {
  await initConfig();
  const token = getToken()
  store.dispatch('app/getSystemInfo');
  const queryObj= getQueryObject()
  
  if(token) {
    const res = await userService.ping() // 如果不返回响应，说明响应被拦截，token失效
    if(typeof res === 'undefined' || res.status === -1) {
      const loginMode = store.state.app.config.global.config.loginMode
      const loginUrl = store.state.app.config.global.config.loginUrl
      const authToken = queryObj.token
      if(!authToken) {
        if(loginMode === 'outer') {
          toSSO(loginUrl, queryObj)
        } else { // 跳到本系统的登录页面
          toLogin()
        }
      } else {
        const resAuth = await userService.auth(authToken)
        if(resAuth.status == 200) {
          store.commit('SET_TOKEN', resAuth.data)
          setToken(resAuth.data)
          await tokenPassed(queryObj)
        } else if(resAuth.status == -2 && loginMode === 'outer') { // 跳到客户方的登录页面
          toSSO(loginUrl, queryObj)
        } else if(loginMode === 'inner') { // 跳到本系统的登录页面
          toLogin()
        }
      }
    } else {
      await tokenPassed(queryObj)
    }
  } else {
    const loginMode = store.state.app.config.global.config.loginMode
    const loginUrl = store.state.app.config.global.config.loginUrl
    const authToken = queryObj.token
    if(!authToken) {
      if(loginMode === 'outer') {
        toSSO(loginUrl, queryObj)
      } else { // 跳到本系统的登录页面
        toLogin()
      }
    } else {
      const resAuth = await userService.auth(authToken)
      if(resAuth.status == 200) {
        store.commit('SET_TOKEN', resAuth.data)
        setToken(resAuth.data)
        await tokenPassed(queryObj)
      } else if(resAuth.status == -2 && loginMode === 'outer') { // 跳到客户方的登录页面
        toSSO(loginUrl, queryObj)
      } else if(loginMode === 'inner') { // 跳到本系统的登录页面
        toLogin()
      }

    }
  }
}
//跳到本系统登录页
function toLogin() {
  Vue.nextTick(() => {
    new Vue({
      el: "#app",
      router,
      store,
      render: (h) => h(App),
    });
  });
  store.dispatch('user/resetToken').then(() => {
    router.push({
      path: '/login'
    })
  })
}
//跳到单点登录页
function toSSO(loginUrl, queryObj) {
  let loginSwitch = sessionStorage.getItem('loginSwitch')
  if(!loginSwitch) {
    loginSwitch = queryObj.loginSwitch
  }
  if(loginSwitch && loginSwitch.startsWith('inner')) {
    sessionStorage.setItem('loginSwitch', 'inner')
    Vue.nextTick(() => {
      new Vue({
        el: "#app",
        router,
        store,
        render: (h) => h(App),
      });
    });
    store.dispatch('user/resetToken').then(() => {
      const queryLogin =  queryObj.loginSwitch
      // url上有loginSwitch参数，则去掉
      if(queryLogin && queryLogin.startsWith('inner')) {
        location.href = location.origin + location.pathname + '#' +'/login'
      } else {
        router.push({
          path: '/login'
        })
      }
    })
  } else {
    window.location.replace(loginUrl)
  }
}

async function tokenPassed(queryObj) {
  const initMenu = category.init()
  const initCache = cacheService.init();
  const p4 = store.dispatch('user/getUserInfo')
  const p5 = accountService.cacheAccountMap()
  await Promise.all([initMenu, initCache, p4, p5])
  setInterval(() => {
    userService.ping()
  }, 600000)
  Vue.nextTick(() => {
    new Vue({
      el: "#app",
      router,
      store,
      render: (h) => h(App),
    });
  });
  const hash = location.hash? location.hash.substring(1): '/'
  let path = queryObj.redirect != null && queryObj.redirect != '' && queryObj.redirect != '/login'? queryObj.redirect: hash != null && hash != ''? hash: '/'
  path = path.substring(0, path.lastIndexOf('?') >=0? path.lastIndexOf('?'): undefined )
  const paramsKeys = Object.keys(queryObj).filter(key => key !=='token' && key !== 'loginSwitch' && key !== 'redirect')
  if(queryObj && paramsKeys.length > 0) {
    let params = "?"
    for(let i = 0; i < paramsKeys.length; i++) {
      params += (paramsKeys[i] + '=' + queryObj[paramsKeys[i]])
      if(i < paramsKeys.length - 1) {
        params += '&'
      }
    }
    path += params
  }
  location.replace(location.origin + location.pathname + '#' +path)
}
