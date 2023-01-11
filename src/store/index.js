import Vue from 'vue'
import Vuex from 'vuex'
import getters from './getters'

Vue.use(Vuex)

// https://webpack.js.org/guides/dependency-management/#requirecontext
const modulesFiles = require.context('./modules', true, /\.js$/)

// you do not need `import app from './modules/app'`
// it will auto require all vuex module from modules file
const modules = modulesFiles.keys().reduce((modules, modulePath) => {
  // set './app.js' => 'app'
  const moduleName = modulePath.replace(/^\.\/(.*)\.\w+$/, '$1')
  const value = modulesFiles(modulePath)
  modules[moduleName] = value.default
  return modules
}, {})

const store = new Vuex.Store({
  modules,
  getters,
  state: {
    //cwt新加的
    //tableData其实就是tableDataAccount
    tableData: [],
    tableDataOrginalLength : -1,
    tableDataRole: [],
    tableDataRoleOrginalLength : -1,
    tableDataAccountGroup: [],
    tableDataAccountGroupOrginalLength : -1,
    tableDataOrg: [],
    tableDataOrgOrginalLength : -1,
    tableDataPerson: [],
    tableDataPersonOrginalLength : -1,
    tableDataSession: [],
    tableDataSessionOrginalLength : -1,
  },
  mutations:{
    // 每一项都是一个函数，可以声明两个形参
    modifyTableData(state,arr){
      state.tableData = arr
    },
    modifyTableDataOrginalLength(state,arr){
      state.tableDataOrginalLength = arr
    },
    modifyTableDataRole(state,arr){
      state.tableDataRole = arr
    },
    modifyTableDataRoleOrginalLength(state,arr){
      state.tableDataRoleOrginalLength = arr
    },

    modifyTableDataAccountGroup(state,arr){
      state.tableDataAccountGroup = arr
    },
    modifyTableDataAccountGroupOrginalLength(state,arr){
      state.tableDataAccountGroupOrginalLength = arr
    },
    modifyTableDataOrg(state,arr){
      state.tableDataOrg = arr
    },
    modifyTableDataOrgOrginalLength(state,arr){
      state.tableDataOrgOrginalLength = arr
    },
    modifyTableDataPerson(state,arr){
      state.tableDataPerson = arr
    },
    modifyTableDataPersonOrginalLength(state,arr){
      state.tableDataPersonOrginalLength = arr
    },
    modifyTableDataSession(state,arr){
      state.tableDataSession = arr
    },
    modifyTableDataSessionOrginalLength(state,arr){
      state.tableDataSessionOrginalLength = arr
    },
  }
  

})

export default store
