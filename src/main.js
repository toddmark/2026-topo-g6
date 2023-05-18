import Vue from "vue";

import Cookies from "js-cookie";
import "normalize.css/normalize.css";

import Element from "element-ui";
import "./styles/element-variables.scss";
import Hite from "@/components/hite";
import warehouseLoader from "@/app/form/material/loader.js";
Vue.use(Element, { size: "mini", zIndex: 3000 });
Vue.use(Hite);

// import enLang from 'element-ui/lib/locale/lang/en'

import "@/styles/index.scss"; // global css
import '@/styles/theme/root-variables.scss';
import '@/styles/theme/dark.scss';
import '@/styles/theme/light.scss';

import App from "./App";
//import store from './store'

import router from "./router";
import '@/styles/theme/override-elementui.scss';

import "./mixins";

import "./icons"; // icon
// import './permission' // permission control
import "./utils/error-log"; // error log
import { getQueryObject } from "./utils"; // error log

import * as filters from "./filters"; // global filters
import { getToken } from '@/utils/auth'
import category from "@/api/category.js";
import server from "@/api/server.js";
import dictionaryService from "@/api/systemSetting/dictionary/dictionaryService.js";
import cmdbService from "@/api/cmdb/cmdbService";
import permissionService from "@/api/permission/permissionService.js";
import accountService from "@/api/systemSetting/account/accountService";

import store from "@/store/index.js";
import userService from "@/api/userService";

//cwt新加的获取当前时间、
//同时还npm install moment --save
import moment from "moment";

//cwt新加的获取当前时间
Vue.prototype.$moment = moment;

/**
 * If you don't want to use mock-server
 * you want to use MockJs for mock api
 * you can execute: mockXHR()
 *
 * Currently MockJs will be used in the production environment,
 * please remove it before going online ! ! !
 */
if (process.env.NODE_ENV === "debugger") {
  const { mockXHR } = require("../mock");
  mockXHR();
}

// Vue.use(Element, {
//   size: Cookies.get('size') || 'medium', // set element-ui default size
//   locale: enLang // 如果使用中文，无需设置，请删除
// })

// register global utility filters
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

async function init() {
  await server.init(); // 系统配置，必须先执行

  const token = getToken()
  if(token) {
    const res = await userService.ping() // 如果不返回响应，说明响应被拦截，token失效
    if(typeof res === 'undefined' || res.status === -1) {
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
    } else {
      const p1 = category.init()
      const p2 = dictionaryService.cacheDictionary()
      const p3 = cmdbService.cacheResourceTree()
      const p4 = store.dispatch('user/getUserInfo')
      const p5 = accountService.cacheAccountMap()
      await Promise.all([p1, p2, p3, p4, p5])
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
      const queryObj= getQueryObject()
      const hash = location.hash? location.hash.substring(1): '/'
      router.push({ path: queryObj.redirect || hash || '/', query: queryObj? getOtherQuery(queryObj): {}})
    }
  } else {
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

}
