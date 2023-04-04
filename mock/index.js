const Mock = require('mockjs')
const { param2Obj } = require('./utils')

//cwt修改
const account = require('./systemSetting/account/account')
const role = require('./systemSetting/role/role')
const accountGroup = require('./systemSetting/accountGroup/accountGroup')
const org = require('./systemSetting/org')
const person = require('./systemSetting/person/person')
const session = require('./systemSetting/session/session')
const about = require('./systemSetting/about/about')
const audit = require('./systemSetting/audit/audit')

const user = require('./user')
// const routerService = require('./routerService')
//cwt原先项目自带的，不需要.回头改掉
const menu = require('./systemSetting/menu')
// const dictionary = require('./systemSetting/dictionary')
const communication = require('./systemSetting/communication')
const dataSource = require('./report/reportSetting/dataSource')
const reportTemplate = require('./report/reportSetting/reportTemplate')
const reportRule = require('./report/reportSetting/reportRule')
const dataSet = require('./report/reportSetting/dataSet')
const reportItems = require('./report/reportItems')
const cmdb = require('./cmdb/index.js')
const dispatch = require('./monitor/moSetting/dispatch/index.js')

const mocks = [
  // // cwt;这里是es6新语法，可以合并下列json
  ...audit,
  ...about,
  ...session,
  ...person,
  ...org,
  //...accountGroup,
  //...account,
  //...role,
  // ...user,
  // ...routerService,
  ...menu,
  // ...dictionary,
  ...communication,
  // ...dataSource,
  // ...reportTemplate,
  // ...reportRule,
  // ...dataSet,
  // ...reportItems,
  // ...cmdb,
  ...dispatch
]

// for front mock
// please use it cautiously, it will redefine XMLHttpRequest,
// which will cause many of your third-party libraries to be invalidated(like progress event).
function mockXHR() {
  // mock patch
  // https://github.com/nuysoft/Mock/issues/300
  Mock.XHR.prototype.proxy_send = Mock.XHR.prototype.send
  Mock.XHR.prototype.send = function() {
    if (this.custom.xhr) {
      this.custom.xhr.withCredentials = this.withCredentials || false

      if (this.responseType) {
        this.custom.xhr.responseType = this.responseType
      }
    }
    this.proxy_send(...arguments)
  }

  function XHR2ExpressReqWrap(respond) {
    return function(options) {
      let result = null
      if (respond instanceof Function) {
        const { body, type, url } = options
        // https://expressjs.com/en/4x/api.html#req
        result = respond({
          method: type,
          body: JSON.parse(body),
          query: param2Obj(url)
        })
      } else {
        result = respond
      }
      return Mock.mock(result)
    }
  }
  for (const i of mocks) {
    Mock.mock(new RegExp(i.url), i.type || 'get', XHR2ExpressReqWrap(i.response))
  }
}

module.exports = {
  mocks,
  mockXHR
}
