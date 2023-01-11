import Vue from 'vue';

import Cookies from 'js-cookie';
import 'normalize.css/normalize.css';

import Element from 'element-ui';
import './styles/element-variables.scss'
import Hite from '@/components/hite'
Vue.use(Element, { size: 'mini', zIndex: 3000 });
Vue.use(Hite)

// import enLang from 'element-ui/lib/locale/lang/en'

import '@/styles/index.scss' // global css

import App from './App'
//import store from './store'
import router from './router'
import './mixins'

import './icons' // icon
// import './permission' // permission control
import './utils/error-log' // error log

import * as filters from './filters' // global filters
import category from './api/category.js'
import server from '@/api/server.js'

//cwt新加的
import getdata from '@/api/getdata.js'
import store from '@/store/index.js'

//cwt新加的获取当前时间、
//同时还npm install moment --save
import moment from 'moment'

//cwt新加的获取当前时间
Vue.prototype.$moment = moment

/**
 * If you don't want to use mock-server
 * you want to use MockJs for mock api
 * you can execute: mockXHR()
 *
 * Currently MockJs will be used in the production environment,
 * please remove it before going online ! ! !
 */
if (process.env.NODE_ENV === 'debugger') {
  const { mockXHR } = require('../mock')
  mockXHR()
}

// Vue.use(Element, {
//   size: Cookies.get('size') || 'medium', // set element-ui default size
//   locale: enLang // 如果使用中文，无需设置，请删除
// })

// register global utility filters
Object.keys(filters).forEach(key => {
  Vue.filter(key, filters[key])
})

Vue.config.productionTip = false

init();

async function init () {
  
  await server.init();
  await category.init();
    //cwt12.16添加
    await getdata.init();
  Vue.nextTick(() => {
    new Vue({
      el: '#app',
      router,
      store,
      render: h => h(App)
    })
    // new Vue({
    //   router,
    //   store,
    //   i18n,
    //   render: h => h(App)
    // }).$mount("#app")
  })
}
