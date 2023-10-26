import Element from "element-ui";
import Vue from "vue";
import "normalize.css/normalize.css";

import Hite from "@/components/hite";
import Template from "@/components/template";
import warehouseLoader from "@/app/form/material/loader.js";
Vue.use(Element, { size: "mini", zIndex: 3000 });
Vue.use(Hite);
Vue.use(Template);

import "@/styles/index.scss"; // global css

import App from "./App.vue";

import router from "./router";
import '@/styles/theme/index.scss';
import "./mixins";

import "./icons"; // icon
import "./utils/error-log"; // error log
import { getQueryObject } from "./utils"; // error log

import * as filters from "./filters"; // global filters
import { getToken } from '@/utils/auth'
import category from "@/api/category.js";
import server from "@/api/server.js";
import cacheService from "@/api/cacheService.js";
import accountService from "@/api/systemSetting/account/accountService";

import store from "@/store/index.js";
import userService from "@/api/userService";
import moment from "moment";
import * as echarts from 'echarts';
import tools from '@/utils/tools'
import Fragment from 'vue-fragment'
import Contextmenu from "vue-contextmenujs"

Vue.use(Fragment.Plugin)
Vue.use(Contextmenu);

echarts.registerTheme('hiteTheme', {
  color: [
    '#2F8FFF',
    '#4BC53F',
    '#3DB8BF',
    '#616F8F',
    '#F4CB5E',
    '#6C5FF0',
    '#D2CEF9',
    '#83C6E8',
    '#D8EDF8',
    '#8C61B4',
    '#A1A8E8',
    '#607FA7',
    '#FBA44F',
    '#D46965',
    '#8BB9B6',
    '#72A461',
    '#F5E33F',
    '#AB83A4',
    '#82CDA2',
    '#617BD6'
  ],
  "line": {
    animation: false,
    "symbolSize": 0,
    "smooth": false,
    emphasis: {
      focus: 'series'
    },
  },
  "bar": {
    barMaxWidth: 100,
    label: {
      align: 'center',
      position: 'top'
    }
  },
  "pie": {
    emphasis: {
      itemStyle: {
        shadowBlur: 10,
        shadowOffsetX: 0,
        shadowColor: 'rgba(0, 0, 0, 0.5)'
      }
    },
    label: {
      position: 'inside'
    }
  },
  "categoryAxis": {
    "axisLine": {
      "show": true,
      "lineStyle": {
        "color": "#777777"
      }
    },
    "axisLabel": {
      "show": true,
      "hideOverlap": true,
    },
    "splitLine": {
      "show": false,
      "lineStyle": {
        "color": [
          "#DEDEDE"
        ]
      }
    },
  },
  "valueAxis": {
    "axisLabel": {
      "show": true,
    },
    "splitLine": {
      "show": true,
      lineStyle: {
        type: 'dashed',
        color: ['#DEDEDE'],
      }
    },
    "axisTick": {
      "show": true,
      "lineStyle": {
        "color": "#777777"
      }
    },
  },
  "timeAxis": {
    "axisLine": {
      "show": true,
      "lineStyle": {
        "color": "#777777"
      }
    },
    "axisTick": {
      "show": true,
      "lineStyle": {
        "color": "#777777"
      }
    },
    "axisLabel": {
      "show": true,
      "hideOverlap": true,
    },
    "splitLine": {
      "show": false,
      "lineStyle": {
        "color": [
          "#DEDEDE"
        ]
      }
    },
  },
  "title": {
    padding: [2, 15],
    left: 8,
    top: 2
  },
  "legend": {
    type: 'scroll',
    padding: [2, 50],
    top: 9,
    "textStyle": {
      color: []
    }
  },
  "tooltip": {
    trigger: 'item',
    axisPointer: {
      show: false,
      snap: true
    },
  },
  "grid": {
    top: 55,
    left: 20,
    right: 20,
    bottom: 60,
    containLabel: true
  },
});

Vue.use(tools)
Vue.prototype.$moment = moment;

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
      console.log('main.js token有值 ping返回空或者-1');
      store.dispatch('user/resetToken').then(() => {
        router.push({
          path: '/login'
        })
      })
    } else {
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
    console.log('main.js 无token');
    store.dispatch('user/resetToken').then(() => {
      router.push({
        path: '/login'
      })
    })
  }
}
