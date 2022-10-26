import Vue from 'vue'
import cmdbApi from "@/api/cmdb-api";
import enumService from "@/app/service/enumService";
import monitorserverApi from '@/api/monitorserver-api';
import { Loading } from 'element-ui';
import personService from '@/app/service/personService.js';
import roleService from '@/app/service/roleService.js';
import categoryApi from '@/api/ui-service-api';
import JSONUtils from '@/utils/JSONUtils';
import utils from '@/utils/utils';
import html2canvas from "html2canvas";
import Canvas2Image from "./canvas2image.js";
import atmCache from "@/components/itsnow/iAttachment/cache.js";
import formUtils from '@/app/form/service/formUtils';
import formService from '@/app/form/service/formService.js';
import formComponents from '@/app/form/control/components.js';
import classService from '@/app/form/service/classService.js';

// 全局混入，关闭tab时清除组件缓存
Vue.mixin({
  beforeRouteLeave(to, from, next) {
    console.log("leave to", to);
    localStorage.setItem('lastView', window.location.origin + window.location.pathname + '#' + to.fullPath)
    if (this.myPage === 'last') {
      this.setPreference(to)
    }
    if (to.query == null) {
      this.$set(to, "query", {});
    }
    if (to.query._refresh == null) {
      this.$set(to.query, "_refresh", "true");
    }
    if (to.meta.selectable == false) {
      return;
    }
    console.log("next");
    next();
  },
  beforeRouteEnter(to, from, next) {
    console.log("enter to", to);
    next();
  },
  data() {
    return {
      EM: {},
      $pageDirty: false,
      splitExpand: true,
      dirtyInfo: "页面有未保存的更改，确定要离开么?"
    }
  },
  computed: {
    myMenuState() {
      return this.$store.state.user.initMenuState
    },
    myPage() {
      return this.$store.state.user.initPage
    },
    // myInitDashboard() {
    //   return this.$store.state.user.initDashboard
    // },
    mySkin() {

      var systemSkin = this.$store.state.user.systemSkin
      var userSkin = this.$store.state.user.skin
      if (userSkin == '') {
        return systemSkin
      } else if (userSkin != '') {
        return userSkin
      }
    },
    needRefresh() {
      if (this.$route.query == null || this.$route.query._refresh == null) {
        return true;
      } else if (this.$route.query._refresh == true || this.$route.query._refresh == "true") {
        return true;
      }
      return false;
    },
  },
  methods: {
    $toPage(to, close) {
      if (typeof to === "string") {
        to = { name: to };
      }      
      if (to.query == null) {
        this.$set(to, "query", {});
      }
      if (to.query._refresh == null) {
        this.$set(to.query, "_refresh", "true");
      }
      if (close) {
        if (this.$pageDirty == 4) {
          this.$confirm(this.dirtyInfo, "提示", {
            customClass: "its_message_box",
            cancelButtonClass: "el-button--mini",
            confirmButtonClass: "el-button--mini",
            cancelButtonText: "取 消",
            confirmButtonText: "确 定",
            type: "warning"
          }).then(() => {
            this._switchPage(to);
          }).catch(err => {
          });
        } else {
          this._switchPage(to);
        }
      } else {
        this.$router.push(to);
      }
    },
    _switchPage(to) {
      let rt = this.$route;
      this.$deleteStore(rt.path);
      let appMain = this.findAppMain(this.$parent);
      this.$deleteCache(rt.path, appMain);
      this.$router.push(to);
    },
    findAppMain(vc){
      if(vc.myName == "appMain"){
        return vc;
      }
      if(vc.$parent != null){
        return this.findAppMain(vc.$parent);
      }else{
        return null;
      }
    },
    $closeCurrent() {
      if (this.$pageDirty) {
      }
    },
    $refreshPage() {
      let view = {}
      this.$store.state.tagsView.visitedViews.forEach((item, index) => {
        if (item.path == this.$route.path) {
          view = item;
        }
      });
      this.$store.dispatch("refreshSelectedTag", view).then(() => {
        this.$store.dispatch("delCachedView", view).then(() => {
          const { fullPath } = view;
          this.$router.push({
            path: "/redirect" + fullPath
          });
        });
      });
    },
    setPreference(pageRouter) {
      const pageRoute = {
        name: pageRouter.name,
        params: pageRouter.params,
        query: pageRouter.query,
        meta: pageRouter.meta
      }
      const obj = {
        initMenuState: this.myMenuState,
        initPage: this.myPage,
        initDashboard: this.initDashboard,
        pageRouter: pageRoute
      }
      const args = JSON.stringify(obj)
      const params = {
        label: this.mySkin,
        name: this.mySkin,
        args
      }
      // 把route存到后台  页面初始化的时候跳过去
      if (window.skinId) {
        params.id = window.skinId
        categoryApi.putSkin(params);
      } else {
        categoryApi.addSkin(params);
      }
    },
    $deleteStore(path){
      let vvs = this.$store.state.tagsView.visitedViews;
      for (let i=0; i< vvs.length; i++) {
          if (vvs[i].path === path) {
              vvs.splice(i, 1);
              console.log("vvs deleted");
              break;
          }
      }
      let cvs = this.$store.state.tagsView.cachedViews;
      for (let i=0; i< cvs.length; i++) {
          if (cvs[i].path === path) {
              cvs.splice(i, 1)
              console.log("cvs deleted");
              break
          }
      }
  },
    $deleteCache(path, appMain) {
      if (appMain == null) {
        console.log("no find appMain");
        return;
      }
      let cs = appMain.$children;
      let componentInstance = null;
      for (let c of cs) {
        if (c.$vnode && c.$vnode.parent && c.$vnode.parent.componentInstance && c.$vnode.parent.componentInstance.cache) {
          componentInstance = c.$vnode.parent.componentInstance;
        }
      }
      if (componentInstance == null) {
        return;
      }
      let cache = componentInstance.cache;
      let keys = componentInstance.keys;

      let key = ""
      keys.map(item => {
        if (item.indexOf(path) > -1) {
          key = item;
        }
      })
      if (cache[key]) {
        if (keys.length) {
          var index = keys.indexOf(key);
          if (index > -1) {
            keys.splice(index, 1);
          }
        }
        cache[key].componentInstance.$destroy() // 执行组件的destory钩子函数
        delete cache[key];
        console.log("cache deleted")
      }
    },
    clearAddEdit(path) { // 去掉路劲后面的add view edit
      if (path.includes('/add')) {
        path = path.replace('/add')
      } else if (path.includes('/edit')) {
        path = path.replace('/edit')
      } else if (path.includes('/view')) {
        path = path.replace('/view')
      } else if (path.includes('/look')) {
        path = path.replace('/look')
      }
      return path
    },

    getRequest(name) {
      return utils.getRequest(name);
    },
    getSessionInfo(name) {
      let str = window.sessionStorage.getItem(name);
      if (str == null || str == "") {
        return null;
      } else {
        try {
          return JSON.parse(str);
        } catch (err) {
          console.log(err);
          return null;
        }
      }
    },
    setSessionInfo(name, info) {
      if (info != null) {
        try {
          let infoStr = JSON.stringify(info);
          sessionStorage.setItem(name, infoStr);
        } catch (err) {
          console.log(err);
        }
      }
    },
    constData(params) {
      const _params = {
        pageNo: params.pageIndex,
        ...params
      };
      return cmdbApi.getConstObjects("Resource", _params);
    },
    // 删除列表
    deleteHandle(Interface, id, orTips = true) {
      return new Promise((resolve, reject) => {
        this.$confirm("此操作将永久删除, 是否继续?", "提示", {
          customClass: "its_message_box",
          cancelButtonClass: "el-button--mini",
          confirmButtonClass: "el-button--mini",
          cancelButtonText: "取 消",
          confirmButtonText: "确 定",
          type: "warning"
        })
          .then(() => {
            Interface(id).then(res => {
              if (res.message.includes('success')) {
                orTips && this.$message.success('删除成功')
                resolve(res);
              } else {
                orTips && this.$message.error('删除失败')
                reject(res);
              }
            });
          })
          .catch((res) => {
            orTips && this.$message({
              type: "info",
              message: "已取消删除"
            });
            reject(res);
          });
      })
    },
    /**
     * 带成功失败提示的操作
     * @param {*} Interface 接口地址
     * @param {*} params 传入参数为数组 如 ['20'] [{ name: '11', label: 'aa' }] ['20', { name: '11', label: 'aa' }]
     * @param {*} tips 提示文字  如新增，编辑，启用.....
     * @param {*} preTips 操作前的二次确认框  如有内容则弹出二次确认框
     * @param {*} tipCatch 错误的时候是否需要提示异常信息
     */
    handleTips(Interface, params, tips, preTips, tipCatch = false, loading = true) {
      if (preTips) {
        return new Promise((resolve, reject) => {
          this.$confirm(preTips, "提示", {
            customClass: "its_message_box",
            cancelButtonClass: "el-button--mini",
            confirmButtonClass: "el-button--mini",
            cancelButtonText: "取 消",
            confirmButtonText: "确 定",
            type: "warning"
          })
            .then(() => {
              Interface(...params).then(res => {
                if (res.message.includes('success')) {
                  tips && this.$message.success(`${tips}成功`)
                  resolve(res);
                } else {
                  tips && !tipCatch && this.$message.error(`${tips}失败`)
                  tips && tipCatch && res.message && this.$message.error(res.message)
                  reject(res);
                }
              });
            })
            .catch((err) => {
              tips && this.$message({
                type: "error",
                message: `已取消${tips}`
              });
              reject(err);
            });
        })
      }
      return new Promise((resolve, reject) => {
        let loadingInstance = loading ? Loading.service() : '';
        Interface(...params).then(res => {
          loading && loadingInstance.close();
          if (res && res.message && res.message.includes('success')) {
            tips && this.$message.success(`${tips}成功`)
            resolve(res);
          } else {
            tips && !tipCatch && this.$message.error(`${tips}失败`)
            tips && tipCatch && res.message && this.$message.error(res.message)
            reject(res);
          }
        }).catch((err) => {
          loading && loadingInstance.close();
          reject(err);
        })
      })
    },
    getEM(names) {
      if (names == null || names.length == 0) {
        return;
      }
      enumService.loadEnums(names).then(es => {
        for (let e of es) {
          this.$set(this.EM, e.name, e.values);
        }
      });
    },
    // 枚举
    getEnum(enumType) {
      return new Promise((resolve, reject) => {
        enumService.getEnum(enumType).then(res => {
          resolve(res);
        }).catch(err => {
          reject(err);
        });
      });
    },
    getEnums(enums) {
      return enumService.loadEnums(enums);
    },

    changeTagName(route) {
      this.$store.state.tagsView.visitedViews.forEach((item, index) => {
        if (item.path === route.path) {
          this.$store.state.tagsView.visitedViews[index].title = route.meta.title
        }
      })
    },
    tableVisited(path) {
      let flag = false;
      this.$store.state.tagsView.visitedViews.forEach(item => {
        if (item.path == path) {
          flag = true
        }
      })
      return flag
    },
    findCompInst(node, deep) {
      if (node.componentInstance && node.componentInstance.cache) {
        return node.componentInstance;
      } else {
        deep++;
        if (deep > 5) {
          return null;
        }
        if (node.parent == null) {
          return null;
        }
        return this.findCompInst(node.parent, deep);
      }
    },

    findCache(t) {

    },

    /**
     * 时间戳转化成时长  用于持续时长
     * @param {*} time // 毫秒
     */
    setTime(time) {
      const dateTime = Math.floor(time / 1000);
      let str = "";
      const day = dateTime / 86400 >= 1 ? `${parseInt(dateTime / 86400)}天` : ''
      const hour = dateTime / 3600 >= 1 ? `${parseInt((dateTime % 86400) / 3600)}时` : ''
      const minites = dateTime / 60 >= 1 ? `${parseInt((dateTime % 3600) / 60)}分` : ''
      const seconds = `${dateTime % 60}秒`

      str = day + hour + minites + seconds;

      if (minites != '') {
        str = day + hour + minites;
        return str;
      } else {
        str = seconds;
        return str;
      }

    },

    formatDate(time, format) {
      return this.formatTime(time, format);
    },

    formatTime(time, format) {
      if (time == null || time == "") {
        return "";
      }
      if (format == null) {
        format = "yyyy-MM-dd hh:mm:ss";
      }
      return time.Format(format);
    },

    formatNow(format) {
      let time = new Date();
      return this.formatTime(time, format);
    },

    string2date(dateString, addYear) {
      let temp = dateString.split(" ");
      let dateArr = temp[0].split("-");
      let year = parseInt(dateArr[0], 10);
      let month = parseInt(dateArr[1], 10) - 1;
      let day = parseInt(dateArr[2], 10);
      let timeStr;
      if (temp.length == 1) {
        timeStr = "00:00:00";
      } else {
        timeStr = temp[1];
      }
      let timeArr = timeStr.split(":");
      let hour = parseInt(timeArr[0], 10);
      let minute = parseInt(timeArr[1], 10);
      let second = parseInt(timeArr[2], 10);
      if (addYear != null) {
        year = year + addYear;
      }
      let date = new Date(year, month, day, hour, minute, second);
      return date;
    },

    toDate(v) {
      if (v == null || v == "") {
        return null;
      }
      if (typeof v === "string") {
        let str = v.trim();
        if (str == "now") {
          return new Date();
        }
        let tempStrs = str.split(" ");
        let dateStrs = tempStrs[0].split("-");
        let year = parseInt(dateStrs[0], 10);
        let month = parseInt(dateStrs[1], 10) - 1;
        let day = parseInt(dateStrs[2], 10);
        let timeStrs = tempStrs[1].split(":");
        let hour = parseInt(timeStrs[0], 10);
        let minute = parseInt(timeStrs[1], 10);
        let second = parseInt(timeStrs[2], 10);
        let date = new Date(year, month, day, hour, minute, second);
        return date;
      } else {
        let dt = new Date(v);
        return dt
      }
    },

    randomName(length, chars) {
      if (!length) {
        length = 8;
      }
      if (!chars) {
        chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
      }
      let arr = chars.split('');
      var uuid = new Array(length);
      for (var i = 0; i < length; i++) {
        uuid.push(arr[Math.floor(Math.random() * arr.length)]);
      }
      return uuid.join('');
    },

    // 只是一个提示框
    tips(val) {
      this.$confirm(val, "提示", {
        customClass: "its_message_box",
        cancelButtonClass: "el-button--mini",
        confirmButtonClass: "el-button--mini",
        cancelButtonText: "取 消",
        confirmButtonText: "确 定",
        type: "warning"
      })
    },

    // 导出blob类型
    exportFile(blob, name, type) {
      let fullName = type == null ? name : name + "." + type;
      if (window.navigator.msSaveBlob) {	//IE以及IE内核的浏览器
        try {
          window.navigator.msSaveBlob(blob, fullName);	//response为接口返回数据，这里请求的时候已经处理了，如果没处理需要在此之前自行处理var data = new Blob([response.data]) 注意这里需要是数组形式的,fileNm就是下载之后的文件名
          // window.navigator.msSaveOrOpenBlob(response, fileNm);	//此方法类似上面的方法，区别可自行百度
        } catch (e) {
          console.log(e);
        }
      }

      var reader = new FileReader();
      reader.readAsDataURL(blob); // 转换为base64，可以直接放入a标签href
      reader.onload = function (e) {
        // 转换完成，创建一个a标签用于下载
        var a = document.createElement("a");
        a.download = fullName;
        a.href = e.target.result;
        $("body").append(a); // 修复firefox中无法触发click
        a.click();
        $(a).remove()
      }
    },

    fieldReadonly(acl, field, wf, mode) {
      if (mode.type === "view") {
        return true;
      }
      if (acl.write == null && acl.readonlyFields == null) {
        return false;
      }
      // if (mode.type === "add") {
      //   return this.formFieldReadonly(acl, field);
      // } else {
        let res = true;
        if(acl != null && acl.write != null ){
          res = acl.write[field.bindName];
        }
        if (res == true) {
          return this.formFieldReadonly(acl, field);
        } else {
          return true;
        }
      // }
    },

    formFieldReadonly(acl, field) {
      let res = acl.readonlyFields[field.name];
      if (res == true) {
        return true;
      } else {
        return false;
      }
    },

    buildFormFields(form) {
      let formFields = formUtils.toFields(form.fields);
      // formFields["$index"] = { type: "input", label: "序号", width: 50, hidden: true, sortable: true };
      if (formFields.created == null) {
        formFields["created"] = { type: "date", name: "created", label: "创建时间", bindName: "created", hidden: true };
      }
      if (formFields.createdBy == null) {
        formFields["createdBy"] = { type: "person", name: "createdBy", label: "创建人", bindName: "createdBy", hidden: true };
      }
      if (formFields.updated == null) {
        formFields["updated"] = { type: "date", name: "updated", label: "更新时间", bindName: "created", hidden: true };
      }
      if (formFields.updatedBy == null) {
        formFields["updatedBy"] = { type: "person", name: "updatedBy", label: "更新人", bindName: "createdBy", hidden: true };
      }
      return formFields;
    },

    buildColumnsFromForm(formFields) {
      let columns = [];
      for (let f of Object.values(formFields)) {
        if (f.hidden != true && f.bind == true && f.bindName != null && f.bindName != "") {
          if (f.bindName != "id" && f.bindName != "tenantId") {
            let ft = f.properties.className == null || f.properties.className == "" || f.properties.fieldType == "string";
            let c = { type: "template", field: f.type, system: false, source: "form", name: f.bindName, label: f.label, width: 200, locked: false, sortable: ft, filtable: ft };
            if (f.type == "select" && f.properties.enum != null && f.properties.enum != "") {
              c.enum = f.properties.enum;
            }
            columns.push(c);
          }
        }
      }
      return this.buildFormColumns({ columns: columns });
    },

    buildFormColumns(config) {
      let columns = [];
      if (config != null && config.columns != null) {
        for (let c of config.columns) {
          columns.push(this.buildFormColumn(c));
        }
      }
      return columns;
    },

    buildFormColumn(c) {
      let width = (c.width == null || c.width == "") ? "200" : c.width;
      let st = c.sortable == true ? 'custom' : false;
      let filter = {
        disabled: c.filtable != true,
      };
      let info = formComponents.getInfo(c.field);
      if (info == null) {
        info = formComponents.getInfo("input");
      }
      let column = {
        name: c.name,
        label: c.label,
        type: c.type,
        minwidth: width,
        displayName: c.displayName,
        hidden: c.hidden,
        filter: filter,
        sortable: st,
        enum: c.enum,
        cell: info.cell
      };
      if (column.type == "eval") {
        column.eval = c.eval;
      } else {
      }
      if (c.locked) {
        column.width = width;
      }
      return column;
    },
    getForm(form) {
      return formService.getForm(form);
    },
    buildForm(classType, service) {
      let form = formUtils.buildForm(classType, service);
      return form;
    },
    buildFormByClassName(service, name) {
      return new Promise((resolve, reject) => {
        classService.getClass(service, name).then(res => {
          if (res.status == 200 && res.data != null) {
            let form = formUtils.buildForm(res.data, service);
            resolve(form);
          }
        }).catch(cerr => {
          reject(cerr);
        })
      });
    },
    getFormFC(formName, className, service) {
      return new Promise((resolve, reject) => {
        if (formName == null || formName == "") {
          classService.getClass(service, className).then(res => {
            if (res.status == 200 && res.data != null) {
              let form = formUtils.buildForm(res.data, service);
              resolve(form);
            }
          }).catch(cerr => {
            reject(cerr);
          });
        } else {
          formService.getForm(formName).then(form => {
            resolve(form);
          }).catch(err => {
            if (err != null && err.status == 404) {
              classService.getClass(service, className).then(res => {
                if (res.status == 200 && res.data != null) {
                  let form = formUtils.buildForm(res.data, service);
                  resolve(form);
                }
              }).catch(cerr => {
                reject(cerr);
              });
            } else {
              if (typeof err == "object") {
                err = err.message;
              }
              reject(err);
            }
          });
        }
      });
    },
    buildFormColumnsEX(form) {
      let columns = [];
      if (form != null && form.columns != null) {
        for (let c of form.columns) {
          columns.push(this.buildFormColumnEX(c));
        }
      }
      return columns;
    },

    buildFormColumnEX(c) {
      let width = (c.width == null || c.width == "") ? "200" : c.width;
      let st = c.sortable == true ? 'custom' : false;
      let column = {
        name: c.name,
        label: c.label,
        minwidth: width,
        type: c.type,
        style: c.style,
        displayName: c.displayName,
        hidden: c.hidden,
        enum: c.enum,
        eval: c.eval,
        vue: c.vue,
        filter: c.filter,
        sortable: st,
        dialog: c.dialog,
        key: c.key
      };
      if (c.locked) {
        column.width = width;
      }
      return column;
    },

    getColumnName(column) {
      let name = column.name;
      if (column.filter != null && column.filter.name != null && column.filter.name != "") {
        name = column.filter.name;
      }
      if (column.key != null && column.key != "") {
        name = column.key;
      }
      return name;
    },

    getColumnType(type) {
      if (type === Number || type === "number") {
        return Number;
      } else if (type === Date || type === "date" || type === "timestamp") {
        return Date;
      } else if (type === Boolean || type === "boolean") {
        return Boolean;
      } else if (type == "enum") {
        return "enum";
      } else if (type === "link") {
        return "link";
      } else if (type === "person") {
        return "person";
      } else if (type === "role") {
        return "role";
      } else if (type === "ip") {
        return "ip";
      } else if (type === "action") {
        return "action";
      } else if (type === "template") {
        return "template";
      } else if (type === "vue") {
        return "vue";
      } else if (type === "html") {
        return "html";
      } else if (type === "eval") {
        return "eval";
      } else if (type === "attachment") {
        return "attachment";
      } else if (type === "checkbox") {
        return "checkbox";
      } else if (type === "log") {
        return "log";
      } else {
        return String;
      }
    },

    getColumnDataType(column) {
      let type = column.type;
      let dataType = column.dataType;
      if (dataType != null && dataType != "") {
        type = dataType;
      }
      return this.getColumnType(type);
    },

    // 插件包重置
    resetPlugin(data) {
      this.handleTips(monitorserverApi.resetMonitorPlugins, [data], '重置', '是否重置!', true)
    },

    bomResize(element) {  // 只针对窗口改变引起echarts改变
      window.addEventListener('resize', () => {
        element.resize()
        console.log(element, 'elelm      ')
      })
    },

    getSystemConfig() {
      let text = localStorage.getItem('itsnowserver');
      return JSON.parse(text);
    },

    getSystemServices() {
      return this.getSystemConfig().services;
    },

    getProductConfig(key, defaultValue) {
      let result = null;
      let text = localStorage.getItem('productconfig');
      let config = JSON.parse(text);
      if (config != null) {
        let arr = key.split(".");
        let current = config;
        for (let k of arr) {
          if (current != null) {
            current = current[k];
          }
        }
        result = current;
      }
      if (result == null) {
        return defaultValue;
      } else {
        return result;
      }
    },
    loadPassportPersons(userIds, reload) {
      return personService.loadPersons(userIds, reload);
    },
    getPassportPersons(userIds) {
      return personService.getPersons(userIds);
    },
    getPassportPersonFromCache(userIds) {
      return personService.getPersonFromCache(userIds);
    },
    loadPassportRoles(roleIds, reload) {
      return roleService.loadRoles(roleIds, reload);
    },
    getPassportRoleFromCache(roleIds) {
      return roleService.getRoleFromCache(roleIds);
    },

    JSONSafeParse(str) {
      return JSONUtils.safeParse(str);
    },
    JSONSafeStringify(obj) {
      return JSONUtils.safeStringify(obj);
    },
    async printElement(elem, fileName, type) {
      if (fileName == null || fileName == "") {
        fileName = "image";
      }
      if (type == null || type == "") {
        type = "jpeg";
      }
      let canvas = await html2canvas(elem);
      var img = Canvas2Image.convertToImage(canvas, canvas.width, canvas.height, type)

      let dataURL = img.getAttribute('src')

      // 下载图片
      let a = document.createElement('a')
      document.body.appendChild(a)
      a.href = img.src
      // 设置下载标题
      a.download = fileName + "." + type;
      a.click()
    },
    confirmAttachment() {
      let path = this.$route.fullPath;
      atmCache.confirm(path);
    },
    copyObject(obj) {
      return utils.copy(obj);
    },
    camel2UnderLine(str) {
      return str.replace(/([A-Z])/g, "_$1").toLowerCase();
      // return str.realace(/[A-Z]/g,function(s){
      //   return 'x x' + s.toLowerCase();
      // }).trim().replaceAll('x x', '_')
    },

    splitCollapse () {
      var paneL = document.getElementsByClassName('splitter-paneL')
      var resizer = document.getElementsByClassName('splitter-pane-resizer')
      var paneR = document.getElementsByClassName('splitter-paneR')
      if(this.splitExpand){
        paneL[0].style.width="0"
        resizer[0].style.left="0"
        paneR[0].style.width="100%"
        return this.splitExpand = false
      }else if(!this.splitExpand){
        paneL[0].style.width="17%"
        resizer[0].style.left="17%"
        paneR[0].style.width="83%"
        return this.splitExpand = true;
      }
    },









    // 设置告警颜色
    setClass(v) {
      switch (v) {
        case 5:
          return "danger";
        case 4:
          return "high";
        case 3:
          return "average";
        case 2:
          return "warning";
        case 1:
          return "info";
      }
    },
    // 设置任务状态颜色
    setJobStatusColor(v) {
      switch (v) {
        case 1:
          return "#333"; // 待处理
        case 2:
          return "#00c100"; // 完成
        case 3:
          return "#ff9600"; // 运行中
        case 4:
          return "red"; // 异常
        case 5:
          return "red"; // 异常:中断
        case 6:
          return "red"; // 异常:取消
        case 7:
          return "red"; // 异常:超时
      }
    },
    // 设置管理状态颜色
    manageStatusColor(v) {
      switch (v) {
        case 0:
          return "red"; // 停用
        case 1:
          return "#00c100"; // 启用
      }
    },
    // 内网服务状态颜色
    agentColor(v) {
      switch (v) {
        case 0:
          return "#ff0000"; // 停止
        case 1:
          return "#00c100"; // 运行
        case 2:
          return "#4b57a0"; // 挂起
        case 3:
          return "#c1c008"; // 日志采集停止
      }
    },
  },
})
