import Vue from 'vue';
import JSONUtils from '@/utils/JSONUtils';
import utils from '@/utils/utils';
import filterUtils from "@/utils/filterUtils";
import server from '@/api/server.js';
import meta from "@/utils/meta.js";
import { getArray } from "@/utils/index";
import formUtils from "@/app/form/service/formUtils";
import axios from 'axios';
import moment from 'moment';


// 全局混入，关闭tab时清除组件缓存
Vue.mixin({
  beforeRouteLeave(to, from, next) {
    //console.log("leave to", to);
    localStorage.setItem('lastView', window.location.origin + window.location.pathname + '#' + to.fullPath)
    if (to.query == null) {
      this.$set(to, "query", {});
    }
    if (to.params == null) {
      this.$set(to, "params", {});
    }
    if (to.meta.selectable == false) {
      return;
    }
    //console.log("next");
    next();
  },
  beforeRouteEnter(to, from, next) {
    //console.log("enter to", to);
    next();
  },
  data() {
    return {
      $pageDirty: false,
      $$banMessage: false,
      $$dirtyInfo: "页面有未保存的更改，确定要离开么?",
      unsave: false,
      unsaveCloseInfo: "页面有未保存的更改，确定要离开么?"
    }
  },
  computed: {
    $$theme() {
      return this.$store.getters.theme;
    },
    $$colors() {
      return [
        '#4BC53F',
        '#2F8FFF',
        '#3DB8BF',
        '#9269B8',
        '#2D66A7',
        '#F2A25F',
        '#7466FB',
        '#74CCEF',
        '#667698',
        '#80AAFF',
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
      ]
    },
    $$dialogOpen() {
      return this.$store.getters.dialog > 0;
    },
    $$random() {
      return this.randomName();
    },
    $$pageSizes() {
      let height = window.innerHeight;
      if (this.$$bigScreen) {
        return [15, 30, 50, 100];
      } else {
        return [10, 20, 50, 100];
      }
    },
    $$bigScreen() {
      let height = window.innerHeight;
      return height > 850;
    }
  },
  methods: {
    $toPage(to, close) {
      console.log(to)
      this.$nextTick(() => {
        this.__toPage(to, close);
      })
    },
    __toPage(to, close) {
      if (this.$$dialogOpen) {
        // this.$warn("请先关闭当前弹窗!");
        console.log("当前还有页面未关闭!");
        return;
      }
      if (typeof to === "string") {
        to = { name: to };
      }
      if (to.query == null) {
        this.$set(to, "query", {});
      }
      if (to.params == null) {
        this.$set(to, "params", {});
      }
      if (close) {
        if (this.$pageDirty == true) {
          this.$hiteConfirm(this.unsaveCloseInfo, "提示", {
            cancelButtonClass: "el-button--mini",
            confirmButtonClass: "el-button--mini",
            cancelButtonText: "取消",
            confirmButtonText: "确定",
            type: "warning"
          }).then(() => {
            this.__switchPage(to);
          }).catch(err => {
          });
        } else {
          this.__switchPage(to);
        }
      } else {
        this.$router.push(to);
      }
    },
    __switchPage(to) {
      this.__deleteCache();
      this.$router.push(to);
    },
    findAppMain(arr) {
      let fd = null
      for (let vc of arr) {
        if (vc.myName == "appMain") {
          fd = vc;
          break;
        }
        if (vc.$children != null) {
          fd = this.findAppMain(vc.$children);
          if (fd != null) {
            break;
          }
        }
      }
      return fd;
    },
    __deleteCache(rt) {
      rt = rt || this.$route
      this.$deleteStore(rt);
      let root = this.$root;
      let appMain = this.findAppMain(root.$children);
      this.$deleteCache(rt.path, appMain);
    },
    $closeCurrent(callback) { // 关闭当前页，地址栏就是本页面
      if (this.$pageDirty) {
        this.$hiteConfirm(this.unsaveCloseInfo, "提示", {
          cancelButtonClass: "el-button--mini",
          confirmButtonClass: "el-button--mini",
          cancelButtonText: "取消",
          confirmButtonText: "确定",
          type: "warning"
        }).then(() => {
          this.__deleteCache();
          callback && callback()
        }).catch(err => {
        });
      } else {
        this.__deleteCache();
        callback && callback()
      }
    },
    $closePage(routeInfo, callback) { // 关闭页面，不一定当前页面就是当前页
      let root = this.$root;
      let appMain = this.findAppMain(root.$children);
      const instance = this._findRouterComponentInstance(routeInfo.path, appMain)
      if (!instance) {
        return
      }
      if (instance.unsave) {
        this.$hiteConfirm(this.unsaveCloseInfo, "提示", {
          cancelButtonClass: "el-button--mini",
          confirmButtonClass: "el-button--mini",
          cancelButtonText: "取消",
          confirmButtonText: "确定",
          type: "warning"
        }).then(() => {
          this.__deleteCache(routeInfo);
          callback && callback()
        }).catch(err => {
        });
      } else {
        this.__deleteCache(routeInfo);
        callback && callback()
      }
    },
    $closeOthers() {
      // console.log(this.$store.state.tagsView.visitedViews);
      let arr = [];
      for (let routeInfo of this.$store.state.tagsView.visitedViews) {
        if (this.$route.path !== routeInfo.path) {
          arr.push({ name: routeInfo.name, path: routeInfo.path });
        }
      }
      for (let rt of arr) {
        this.__deleteCache(rt);
      }

    },
    $updateVisitedView(view) {
      this.$store.dispatch("tagsView/updateVisitedView", view);
    },
    $refreshPage(view) {
      let to = this.$route;
      let root = this.$root;
      let appMain = this.findAppMain(root.$children);
      this.$deleteCache(view.path, appMain);
      let { fullPath } = to;
      this.$router.replace({
        path: '/redirect' + fullPath
      });
    },
    $deleteStore(rt) {
      let vvs = this.$store.state.tagsView.visitedViews;
      for (let i = 0; i < vvs.length; i++) {
        if (vvs[i].path === rt.path) {
          vvs.splice(i, 1);
          console.log("delete vvs:" + rt.path);
          break;
        }
      }
      let cvs = this.$store.state.tagsView.cachedViews;
      for (let i = 0; i < cvs.length; i++) {
        if (cvs[i] === rt.name) {
          cvs.splice(i, 1)
          console.log("delete cvs:" + rt.name);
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
        if (item == path) {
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
        cache[key] = null;
        delete cache[key];
        console.log("cache deleted" + key)
      }
    },
    $getSessionInfo(name) {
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
    $setSessionInfo(name, info) {
      if (info != null) {
        try {
          let infoStr = JSON.stringify(info);
          sessionStorage.setItem(name, infoStr);
        } catch (err) {
          console.log(err);
        }
      }
    },

    $getLocaleStorage(item) {
      return window.localStorage.getItem(item);
    },
    $getServer() {
      return server.getServer();
    },
    $success(msg) {
      if (this.$$banMessage == true) {
        return;
      }
      if (msg == null || msg == "") {
        msg = "成功";
      }
      this.$message.success(msg);
    },
    $error(msg, err) {
      if (this.$$banMessage == true) {
        return;
      }
      if (err == null || err == "") {
        this.$message.error(msg);
      } else {
        if (typeof err === 'object') {
          if (err.message != null && err.message != "") {
            this.$message.error(msg + ":" + err.message);
          } else {
            this.$message.error(msg);
          }
        } else {
          this.$message.error(msg + ":" + err.message);
        }
        console.log(err);
      }
    },
    $warn(msg) {
      if (this.$$banMessage == true) {
        return;
      }
      if (msg == null || msg == "") {
        msg = "警告";
      }
      this.$message({
        message: msg,
        type: 'warning'
      });
    },
    $deleteInfo(data) {
      if (this.$$banMessage == true) {
        return;
      }
      if (data == null) {
        return;
      }
      console.log(data);
      if (data.success == 0) {
        if (data.fail > 0) {
          this.$error("删除失败 " + data.fail + " 条 。失败原因: [" + data.message + "]");
        } else {
          this.$success("删除成功");
        }
      } else {
        if (data.fail == 0) {
          this.$success("成功删除 " + data.success + " 条");
        } else {
          this.$warn("删除完成, 成功 " + data.success + " 条, 失败 " + data.fail + " 条。失败原因: [" + data.message + "]");
        }
      }
    },
    $errorTip(msg) {
      const h = this.$createElement;
      this.$msgbox({
        title: '警告',
        message: h('p', { class: 'message-section' }, [
          h('i', { class: 'iconfont', style: 'color: #147BF4; font-size: 24px;', domProps: { innerHTML: '&#xe696;' } }),
          h('span', { style: 'color: var(--basic-font-color); font-size: 14px; font-weight: 400; margin-left: 10px;' }, msg)
        ]),
        dangerouslyUseHTMLString: true,
        customClass: 'hite-error-box',
        showCancelButton: false,
        confirmButtonText: '确定',
        cancelButtonText: '取消',
      })
    },
    $filterNode(value, data, node, labelProp) { // 树组件过滤函数
      if (!value) return true;
      let nodeLabel = ''
      if (labelProp != null) {
        let type = typeof labelProp
        if (type == 'function') {
          nodeLabel = labelProp(data)
        } else {
          labelProp = labelProp || 'label'
          nodeLabel = data[labelProp]
        }
      } else {
        labelProp = labelProp || 'label'
        nodeLabel = data[labelProp]
      }
      return nodeLabel != null && nodeLabel != '' && nodeLabel.toUpperCase().trim().indexOf(value.toUpperCase().trim()) !== -1;
    },
    $watchPropsChange(props, callback) {
      if (Array.isArray(props)) {
        if (props && props.length > 0) {
          props.forEach(prop => {
            this.$watch(prop, (newVal, oldVal) => {
              callback && callback(newVal, oldVal)
              this.unsave = true
            }, {
              deep: true
            })
          })
        }
      } else {
        if (props != null && props != '') {
          this.$watch([props], (newVal, oldVal) => {
            callback && callback(newVal, oldVal)
            this.unsave = true
          }, {
            deep: true
          })
        }
      }
    },
    $hasPermission(code) {
      const permissions = this.$store.getters.permissions
      if (permissions) {
        if (permissions.includes(code)) {
          return true
        }
      }
      return false
    },
    $ifLikeAdministrator() {
      // 判断是否是系统管理员类型
      const roles = getArray(this.$store.getters.roles);
      const hasAdminRole = roles.some((role) => {
        return ["administrator", "cmdbAdmin"].includes(role);
      });
      return hasAdminRole;
    },
    __newFilter(column, comparison, params, condition) {
      return filterUtils.newFilter(column, comparison, params, condition)
    },
    __andFilter(source, column, comparison, params) {
      return filterUtils.andFilter(source, column, comparison, params);
    },
    __andFilters(source, target, condition) {
      return filterUtils.andFilters(source, target, condition);
    },
    __isNullOrBlank(string) {
      if (string != null) {
        if (string.trim().length > 0) {
          return false;
        }
      }
      return true;
    },
    __isNotEmpty(value) {
      if (typeof value === "string") {
        value = value.trim();
      }

      return value != null && value !== "";
    },
    __getMetaClass(name, template) {
      let metaClass = meta.getMetaClass(name, template);
      if (metaClass != null) {
        return JSON.parse(JSON.stringify(metaClass));
      } else {
        return null;
      }
    },
    __getMetaLabel(name, template) {
      if (name == null || name == '') {
        return ''
      } else {
        let type = this.__getMetaClass(name, template);
        if (type != null) {
          return type.label;
        } else {
          return name;
        }
      }
    },
    __getDefaultResourceLabel(data) {
      const { resourceClass, ip } = data;
      const resourceClassCN = this.__getMetaLabel(resourceClass);
      const resource = { label: "" };

      if (resourceClassCN) {
        resource.label += resourceClassCN;
      }

      if (ip) {
        if (resource.label) {
          resource.label += `[${ip}]`;
        } else {
          resource.label += `${ip}`;
        }
      }

      return resource;
    },
    __getResourceIcon(resource) {
      let icon = resource.icon;
      if (icon == null || icon == "") {
        return this.__getMetaIcon(resource.metaClass);
      } else {
        return icon;
      }
    },
    __getMetaBloods(name, template) {
      if (name != null && name != "") {
        return meta.getBloods(name, template);
      } else {
        return [];
      }
    },
    __getMetaIcon(name) {
      if (name == null || name == "") {
        return "";
      }
      let type = this.__getMetaClass(name);
      if (type != null) {
        let icon = type.icon;
        if (icon == null || icon == "") {
          return this.__getMetaIcon(type.parent);
        } else {
          return icon;
        }
      } else {
        return "";
      }
    },
    __washResourceIcon(list) {
      if(list != null && list.length > 0){
        for(let res of list){
          if(res.icon == null || res.icon == ""){
            res.icon = this.__getMetaIcon(res.metaClass);
            let mmic = meta.getMMIcon(res.manufacturer, res.model);
            if(mmic != null){
              res.icon = mmic;
            }
          }
        }
      }
      return list;
    },
    __isMeta(name, target, template) {
      return meta.is(name, target, template);
    },
    __getMetaForm(name, template, type) {
      return formUtils.getMetaForm(name, template, type);
    },
    __parseTableConfig(config, operation) {
      return formUtils.parseTableConfig(config, operation);
    },
    __parseFormColumns(raw) {
      return formUtils.buildColumns(raw);
    },
    __getAlarmLevelColor(level) {
      if (level == "1") {
        return "alarm-level-hint-color"
      } else if (level == "2") {
        return "alarm-level-general-color"
      } else if (level == "3") {
        return "alarm-level-lurgency-color"
      } else if (level == "4") {
        return "alarm-level-senior-color"
      } else if (level == "5") {
        return "alarm-level-urgency-color"
      }
    },
    __getAlarmLevelColorValue(level) {
      if (level == "5") {
        return "#EC3F3F"
      } else if (level == "4") {
        return "#C23AB5"
      } else if (level == "3") {
        return "#E77913"
      } else if (level == "2") {
        return "#D9C300"
      } else if (level == "1") {
        return "#2D9EED"
      }
    },

    _findRouterComponentInstance(path, appMain) { // 获取路由对应的vue实例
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
        if (item == path) {
          key = item;
        }
      })
      if (cache[key]) {
        return cache[key].componentInstance
      }
      return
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
    __formatTime(time, format) {
      if (time == null || time == "") {
        return "";
      }
      if (format == null) {
        format = "yyyy-MM-DD HH:mm:ss";
      }
      if (typeof time == "bigint" || typeof time == "number") {
        return moment(time).format(format);
      } else {
        return moment(time).format(format);
      }
    },

    formatNow(format) {
      let time = new Date();
      return this.__formatTime(time, format);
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
    __getImgSrc(code) {
      if (code != null && code != '') {
        return `ops/api/v1/icon/download/${code}`;
      }
    },
    //时间戳格式化，diff单位：毫秒
    __formatDiff(diff) {
      diff = Math.floor(Number(diff) / 1000)
      let d = 0;
      let h = -1;
      let m = -1;
      let s = -1;
      if (diff < 60) {
        s = diff
      } else if (3600 > diff && diff >= 60) {
        m = Math.floor(diff / 60)
        s = (diff - m * 60)
      } else if (86400 > diff && diff >= 3600) {
        h = Math.floor(diff / 3600)
        m = Math.floor((diff - h * 3600) / 60)
        s = diff - h * 3600 - m * 60
      } else if (diff >= (86400)) {
        d = Math.floor(diff / 86400)
        h = Math.floor((diff - d * 86400) / 3600)
        m = Math.floor((diff - d * 86400 - h * 3600) / 60)
        s = diff - d * 86400 - h * 3600 - m * 60
      }
      let res = "";
      if (s > 0) {
        res = s + "秒";
      }
      if (m > 0) {
        res = m + "分" + res;
      }
      if (h > 0) {
        res = h + "时" + res;
      }
      if (d > 0) {
        res = d + "天" + res;
      }
      return res;

    },
    __formatDuration(time1, time2) {
      if (time2 == null) {
        time2 = parseInt(new Date().getTime());
      }
      let now = Math.floor((time2 - time1) / 1000);
      let d = 0;
      let h = -1;
      let m = -1;
      let s = -1;
      if (now < 60) {
        s = now
      } else if (3600 > now && now >= 60) {
        m = Math.floor(now / 60)
        s = (now - m * 60)
      } else if (86400 > now && now >= 3600) {
        h = Math.floor(now / 3600)
        m = Math.floor((now - h * 3600) / 60)
        s = now - h * 3600 - m * 60
      } else if (now >= (86400)) {
        d = Math.floor(now / 86400)
        h = Math.floor((now - d * 86400) / 3600)
        m = Math.floor((now - d * 86400 - h * 3600) / 60)
        s = now - d * 86400 - h * 3600 - m * 60
      }
      let res = "";
      if (s > 0) {
        res = s + "秒";
      }
      if (m > 0) {
        res = m + "分" + res;
      }
      if (h > 0) {
        res = h + "时" + res;
      }
      if (d > 0) {
        res = d + "天" + res;
      }
      return res;
    },
    __formatDurationTime(time1, time2) {
      if (time2 == null) {
        time2 = parseInt(new Date().getTime());
      }

      const durationTime = time2 - time1;
      const durationCN = this.__formatDuration(time1, time2);

      return {
        durationCN,
        durationTime,
      };
    },
    __getAvatar(account) {
      let info = this.$store.getters.accountsCache[account];
      if (info == null) {
        return ""
      } else {
        let res = info.avatar;
        if (res == null) {
          res = "";
        }
        return res;
      }
    },
    __getEnum(name) {
      const dictionaryCache = this.$store.getters.dictionaryInfo;
      return dictionaryCache[name];
    },
    __translateByEnum(name, value) {
      let dict = this.__getEnum(name);
      if (value != null && dict != null && dict.options != null) {
        for (let op of dict.options) {
          let enumValue = this.changeType(dict, op.value)
          if (value === enumValue) {
            return op.label;
          }
        }
      }
      return value;
    },
    __getOptions(name) {
      let em = this.__getEnum(name);
      if (em == null) {
        return [];
      } else {
        return em.options;
      }
    },
    __translateColumn(column) {
      return filterUtils.translateColumn(column);
    },
    __ends(str, suffix) {
      return utils.endsWith(str, suffix);
    },
    //数据千进制，最多保留2位小数
    __tFormatUnitNumber(value, unit, defalutValue=0) {
      if (unit == null || unit == "") {
        value = parseInt(value * 100) / 100
        return value;
      } else {
        let str = "";
        if (value == null) {
          if (defalutValue == null) {
            str = unit;
          } else {
            str = defalutValue + unit;
          }
        } else if(unit.toLowerCase() == 's') { //秒就不进行转换了
          value = parseInt(value * 100) / 100
          str = value + unit;
        } else if(unit.toLowerCase() == 'ms') { //ms最多转换为s
          value = Number(value)
          if(value > 1000) {
            value = value / 1000
            str = parseInt(value * 100) / 100 + 's';
          } else {
            str = parseInt(value * 100) / 100 + unit;
          }
        } else {
          value = Number(value)
          str = this.__tFormatNumber(value, unit);
        }
        return str;
      }
    },
    // 最多保留2位小数
    __tFormatNumber(value=0, unit) {
      if (value > 1000) {
        let u = "";
        let v = value;
        let s = unit[0];
        if (s == "k") {
          u = "m";
        } else if (s == "K") {
          u = "M";
        } else if (s == "m") {
          u = "g";
        } else if (s == "M") {
          u = "G";
        } else if (s == "g") {
          u = "t";
        } else if (s == "G") {
          u = "T";
        } else if (s == "t") {
          u = "p";
        } else if (s == "T") {
          u = "P";
        } else { // 单位不带数量级前缀
          unit = 'K' + unit
          u = 'K'
        }
        if (u != "") {
          u = u + unit.slice(1);
          v = (v / 1000);
          return this.__tFormatNumber(v, u);
        }
      }
      let str = parseInt(value * 100) / 100;
      const reg = /([kmgtp]?)(bytes?)/i
      if(reg.test(unit)) {
        const ret = reg.exec(unit)
        const magnitudeStr = ret[1]
        const unitStr = ret[2]
        if(unitStr != null) {
          return str + unit.replaceAll(magnitudeStr, magnitudeStr.toLocaleUpperCase()).replaceAll(unitStr, 'B')
        } else {
          return str + unit.replaceAll(magnitudeStr, 'B')
        }
      } else {
        return str + unit;
      }
    },
    __toFixed(params = {}) {
      const { value, fixed, remove0FromEnd = true } = params;

      let result = value.toFixed(fixed);

      if (remove0FromEnd) {
        result = `${Number(result)}`
      }

      return result;
    },
    // 获取格式化后的单位
    __getTargetUnit(max, min, unit) {
      let maxAbsValue = Math.max(Math.abs(max), Math.abs(min))
      let targetUnit = null
      if(unit) {
        const valueUnit = this.__tFormatUnit(maxAbsValue, unit)
        const reg = /([\d.]+)/
        const valueSeg = reg.exec(valueUnit)[1]
        targetUnit = valueUnit.replace(valueSeg, '')
      }
      return targetUnit
    },
    //数据千进制(格式化到某一单位)
    __tFormatTargetUnit(value, unit, targetUnit, defalutValue=0, fixed=2) {
      if(!targetUnit) {
        return this.__tFormatUnit(value, unit, defalutValue, fixed)
      }
      if (unit == null || unit == "") {
        value = Number(value)
        return value !== 0? this.__toFixed({ value, fixed }): 0;
      } else {
        let str = "";
        if (value == null) {
          if (defalutValue == null) {
            str = targetUnit;
          } else {
            str = defalutValue + targetUnit;
          }
        } else if(unit.toLowerCase() == 's') { //秒就不进行转换了
          value = Number(value)
          str = (value !== 0? this.__toFixed({ value, fixed }): 0) + unit;
        } else if(unit.toLowerCase() == 'ms') { //ms最多转换为s
          value = Number(value)
          if(targetUnit == 's') {
            value = value / 1000
            str = this.__toFixed({ value, fixed }) + 's';
          } else {
            str = (value !== 0? this.__toFixed({ value, fixed }): 0) + unit;
          }
        } else {
          value = Number(value)
          str = this.__tFormatTarget(value, unit, fixed, targetUnit);
        }
        return str;
      }
    },
    //数据千进制(格式化到某一单位)
    __tFormatTarget(value=0, unit, fixed=2, targetUnit) {
      const reg = /([kmgtp]?)(bytes?)/i
      let magnitudeStr = ''
      let unitStr = ''
      if(reg.test(unit)) {
        const ret = reg.exec(unit)
        magnitudeStr = ret[1]
        unitStr = ret[2]
        let tempUnit = ''
        if(unitStr != null) {
          tempUnit = unit.replaceAll(magnitudeStr, magnitudeStr.toLocaleUpperCase()).replaceAll(unitStr, 'B')
        } else {
          tempUnit = unit.replaceAll(magnitudeStr, 'B')
        }
      }
      if ((unit != targetUnit && !reg.test(unit)) || (reg.test(unit) && tempUnit != targetUnit)) {
        let u = "";
        let v = value;
        let s = unit[0];
        if (s == "k") {
          u = "m";
        } else if (s == "K") {
          u = "M";
        } else if (s == "m") {
          u = "g";
        } else if (s == "M") {
          u = "G";
        } else if (s == "g") {
          u = "t";
        } else if (s == "G") {
          u = "T";
        } else if (s == "t") {
          u = "p";
        } else if (s == "T") {
          u = "P";
        } else { // 单位不带数量级前缀
          unit = 'K' + unit
          u = 'K'
        }
        if (u != "") {
          u = u + unit.slice(1);
          v = this.__toFixed({ value: v / 1000, fixed })
          v = Number(v)
          return this.__tFormatTarget(v, u, fixed, targetUnit);
        }
      }
      let str = (value !== 0? this.__toFixed({ value, fixed }): 0) + "";
      if (str.endsWith(".00")) {
        str = str.substring(0, str.length);
      }

      if(reg.test(unit)) {
        if(unitStr != null) {
          return str + unit.replaceAll(magnitudeStr, magnitudeStr.toLocaleUpperCase()).replaceAll(unitStr, 'B')
        } else {
          return str + unit.replaceAll(magnitudeStr, 'B')
        }
      } else {
        return str + unit;
      }
    },
    //数据千进制
    __tFormatUnit(value, unit, defalutValue=0, fixed=2) {
      if (unit == null || unit == "") {
        value = Number(value)
        return value !== 0? this.__toFixed({ value, fixed }): 0;
      } else {
        let str = "";
        if (value == null) {
          if (defalutValue == null) {
            str = unit;
          } else {
            str = defalutValue + unit;
          }
        } else if(unit.toLowerCase() == 's') { //秒就不进行转换了
          value = Number(value)
          str = (value !== 0? this.__toFixed({ value, fixed }): 0) + unit;
        } else if(unit.toLowerCase() == 'ms') { //ms最多转换为s
          value = Number(value)
          if(value > 1000) {
            value = value / 1000
            str = this.__toFixed({ value, fixed }) + 's';
          } else {
            str = (value !== 0? this.__toFixed({ value, fixed }): 0) + unit;
          }
        } else {
          value = Number(value)
          str = this.__tFormat(value, unit, fixed);
        }
        return str;
      }
    },
    __tFormat(value=0, unit, fixed=2) {
      if (value > 1000) {
        let u = "";
        let v = value;
        let s = unit[0];
        if (s == "k") {
          u = "m";
        } else if (s == "K") {
          u = "M";
        } else if (s == "m") {
          u = "g";
        } else if (s == "M") {
          u = "G";
        } else if (s == "g") {
          u = "t";
        } else if (s == "G") {
          u = "T";
        } else if (s == "t") {
          u = "p";
        } else if (s == "T") {
          u = "P";
        } else { // 单位不带数量级前缀
          unit = 'K' + unit
          u = 'K'
        }
        if (u != "") {
          u = u + unit.slice(1);
          v = this.__toFixed({ value: v / 1000, fixed })
          v = Number(v)
          return this.__tFormat(v, u, fixed);
        }
      }
      let str = (value !== 0? this.__toFixed({ value, fixed }): 0) + "";
      if (str.endsWith(".00")) {
        str = str.substring(0, str.length);
      }

      const reg = /([kmgtp]?)(bytes?)/i
      if(reg.test(unit)) {
        const ret = reg.exec(unit)
        const magnitudeStr = ret[1]
        const unitStr = ret[2]
        if(unitStr != null) {
          return str + unit.replaceAll(magnitudeStr, magnitudeStr.toLocaleUpperCase()).replaceAll(unitStr, 'B')
        } else {
          return str + unit.replaceAll(magnitudeStr, 'B')
        }
      } else {
        return str + unit;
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

    $download(service, url) {
      url = service + url;
      let token = this.$store.getters.token;
      return axios.get(url, {
        responseType: 'arraybuffer',
        headers: { 'token': token }
      }).then(response => {
        const blob = new Blob([response.data]);
        let fileName = response.headers["content-disposition"].split(";")[1].split("filename=")[1];
        this.$exportFile(blob, fileName);
      }).catch(res => {
        console.log(res)
      });

    },

    // 导出blob类型
    $exportFile(blob, name, type) {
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

    dispatch(componentName, eventName, params) {
      var parent = this.$parent || this.$root;
      var name = parent.$options.componentName;

      while (parent && (!name || name !== componentName)) {
        parent = parent.$parent;

        if (parent) {
          name = parent.$options.componentName;
        }
      }
      if (parent) {
        parent.$emit.apply(parent, [eventName].concat(params));
      }
    },

    getSystemConfig() {
      let text = localStorage.getItem('hiteserver');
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

    JSONSafeParse(str) {
      return JSONUtils.safeParse(str);
    },
    JSONSafeStringify(obj) {
      return JSONUtils.safeStringify(obj);
    },
    copyObject(obj) {
      return utils.copy(obj);
    },
    changeType(val,enumValue) {
      if (val.dataType === "number"){
        enumValue = +enumValue;
      } else if (val.dataType === "boolean" && enumValue === "true"){
        enumValue = true;
      }else if (val.dataType === "boolean" && enumValue === "false"){
        enumValue = false;
      }
      return enumValue
    },
  },
})
