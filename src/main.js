//生产环境屏蔽控制台输出
import CryptoJS from "crypto-js";

if (process.env.NODE_ENV === 'production') {
  console.log = () => {
  }
  console.info = () => {
  }
  console.warn = () => {
  }
  console.debug = () => {
  }
}

//TODO 这个方法别忘记删掉
console.token = () => {
  const secretB64 = "9u7ezIcw4MyvO4ngfiuwVqSevGdEHWvSg2cM9ZvMWRQ="; // 32 字节示例
  const plaintext = JSON.stringify({id: "test", ts: new Date().getTime()});
  // 1. 密钥 & IV
  const key = CryptoJS.enc.Base64.parse(secretB64);   // 32 字节
  const iv = CryptoJS.lib.WordArray.random(16);      // 16 字节

  // 2. 加密
  const encrypted = CryptoJS.AES.encrypt(plaintext, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });

  // 3. 拼接 IV + 密文
  const combined = iv.concat(encrypted.ciphertext);

  // 4. 转成 Base64 字符串
  return encodeURIComponent(combined.toString(CryptoJS.enc.Base64));
}

import Element from "element-ui";
import Vue from "vue";
import "normalize.css/normalize.css";

import Hite from "@/components/hite";
import Template from "@/components/template";
import keepAlive from "@/components/element-admin/KeepAlive";
import "@/app/form/material/loader.js";
import "@/app/components/monaco/utils/zh-hans.js";

/** dirctive start **/
import elDragDialog from "@/directive/el-drag-dialog";
import permission from "@/directive/permission";
import filterEmoji from "@/directive/filterEmoji";
import removeAria from "@/directive/removeAria";
import elTooltipFullscreen from "@/directive/el-tooltip-fullscreen";
import hiteLoadingProgress from "@/directive/loading-progress";
import paramsDialogInstall from "@/app/components/discover/paramsDialog/utils/install"
import discoverFormInstall from "@/app/components/discover/form/utils/install.js"

Vue.use(elDragDialog);
Vue.use(permission);
Vue.use(filterEmoji);
Vue.use(removeAria);
Vue.use(elTooltipFullscreen);
Vue.use(hiteLoadingProgress);
/** dirctive end **/

import "@/utils/checkAutoplaySupport";

Vue.use(Element, {size: "mini", zIndex: 3000});
Vue.use(Hite);
Vue.use(Template);
Vue.use(paramsDialogInstall);
Vue.use(discoverFormInstall);

Vue.component('keep-alive', keepAlive);

import "@/styles/index.scss"; // global css

import App from "./App.vue";

import router from "./router";
import '@/styles/theme/index.scss';
import "./mixins";

import "./icons"; // icon
//NMS2-6215 在拓扑图上操作，console报错后系统卡死
// import "./utils/error-log"; // error log
import {getQueryObject} from "./utils"; // error log

import * as filters from "./filters"; // global filters
import {getToken, setToken} from '@/utils/auth'
import category from "@/api/category.js";
import server from "@/api/server.js";
import cacheService from "@/api/cacheService.js";
import accountService from "@/api/systemSetting/account/accountService";

import store from "@/store/index.js";
import userService from "@/api/userService";
import tools from '@/utils/tools'
import {Fragment} from 'vue-frag'
import Contextmenu from "vue-contextmenujs"
import vueProtoFuns from "@/utils/vueProtoFuns"
import Config from "@/api/server.js";

Vue.component('fragment', Fragment)
Vue.use(Contextmenu);
Vue.use(tools)

for (const [name, func] of Object.entries(vueProtoFuns)) {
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

async function initConfig() {
  await server.init(); // 系统配置，必须先执行
  Vue.prototype.$$hiteConfig = store.state.app.config;
}

async function init() {
  await initConfig();
  const token = getToken()
  store.dispatch('app/getSystemInfo');
  const queryObj = getQueryObject()
  const loginMode = store.state.app.config.global.config.loginMode

  if (loginMode === 'outer') { // 配置单点登录
    const authToken = queryObj.token
    const loginUrl = store.state.app.config.global.config.loginUrl
    if (!authToken) { // url不带token,则判断本地token是否有效
      if (token) {
        const res = await userService.ping() // 如果不返回响应，说明响应被拦截，token失效
        if (typeof res === 'undefined' || res.status === -1) {
          toSSO(loginUrl, queryObj)
        } else {
          await tokenPassed(queryObj)
        }
      } else {
        toSSO(loginUrl, queryObj)
      }
    } else { // url有token,则抛弃本地token
      const resAuth = await userService.auth(authToken)
      if (resAuth.status == 200) {
        store.commit('SET_TOKEN', resAuth.data)
        setToken(resAuth.data)
        await tokenPassed(queryObj)
      } else if (resAuth.status == -2) { // 跳到客户方的登录页面
        toSSO(loginUrl, queryObj)
      }
    }
  } else { // 配置本系统登录
    if (token) {
      const res = await userService.ping() // 如果不返回响应，说明响应被拦截，token失效
      if (typeof res === 'undefined' || res.status === -1) {
        toLogin()
      } else {
        await tokenPassed(queryObj)
      }
    } else {
      const authToken = queryObj.token
      if (authToken) { // url不带token,则判断本地token是否有效
        const resAuth = await userService.auth(authToken)
        if (resAuth.status == 200) {
          store.commit('SET_TOKEN', resAuth.data)
          setToken(resAuth.data)
          await tokenPassed(queryObj)

        } else {
          toLogin()
        }
      } else {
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
    location.href = location.origin + location.pathname + '#' + '/login'
  })
}

//跳到单点登录页
function toSSO(loginUrl, queryObj) {
  let loginSwitch = sessionStorage.getItem('loginSwitch') // 单点登录的后门
  if (!loginSwitch) {
    loginSwitch = queryObj.loginSwitch
  }
  if (loginSwitch && loginSwitch.startsWith('inner')) {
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
      const queryLogin = queryObj.loginSwitch
      location.href = location.origin + location.pathname + '#' + '/login'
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
  const hash = location.hash ? location.hash.substring(1) : '/'
  let path = queryObj.redirect != null && queryObj.redirect != '' && queryObj.redirect != '/login' ? queryObj.redirect : hash != null && hash != '' ? hash : '/'
  path = path.substring(0, path.lastIndexOf('?') >= 0 ? path.lastIndexOf('?') : undefined)
  const paramsKeys = Object.keys(queryObj).filter(key => key !== 'token' && key !== 'loginSwitch' && key !== 'redirect')
  if (queryObj && paramsKeys.length > 0) {
    let params = "?"
    for (let i = 0; i < paramsKeys.length; i++) {
      params += (paramsKeys[i] + '=' + queryObj[paramsKeys[i]])
      if (i < paramsKeys.length - 1) {
        params += '&'
      }
    }
    path += params
  }
  // location.replace(location.origin + location.pathname + '#' + path)
  const targetPath = decodeURIComponent(path);
  const baseUri = `${window.location.origin}${window.location.pathname}`;
  history.replaceState({}, document.title, baseUri + `#${targetPath}`);
  router.push(targetPath);
}
