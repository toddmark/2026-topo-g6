import { Decimal } from "decimal.js";
import { debounce } from "lodash";
import utils from '@/utils/utils';
import {
  path2Value,
  removeElement,
  isSystemUpTime,
  getDecimalPlaces,
  getString,
  toLoginPage,
  getUrlByCode,
  getPicUrl,
  addVersionOnUrl,
  getArray,
  getObject,
} from "@/utils/index";
import { preorderTraversal } from "@/utils/tree";
import filterUtils from "@/utils/filterUtils";
import formUtils from "@/app/form/service/formUtils";
import axios from 'axios';
import meta from "@/utils/meta.js";
import store from "@/store/index.js";
import server from '@/api/server.js';
import moment from 'moment';
import formDataService from "@/api/form/formDataService.js";
import alarmService from "@/api/monitor/alarmService.js";
import netStormSetting from "@/api/monitor/netStormSetting.js";
import MessageBox from '@/components/packages/message-box/index.js';
import factorJson from "@/app/monitor/moSetting/metrics/factor_1024.json"
import trapOidJson from "@/app/monitor/trap/trapOidJson.json"
import mibOidService from '@/api/monitor/mibOidService.js';

export default {
  path2Value,
  __getDecimalPlaces: getDecimalPlaces,
  $getUrlByCode: getUrlByCode,
  $getPicUrl: getPicUrl,
  $addVersionOnUrl: addVersionOnUrl,
  $hiteConfirm(message, title, options) {
    return MessageBox.confirm(message, title, options)
  },
  $errorTip(msg, options) {
    msg = getString(msg);
    const h = this.$createElement;
    return MessageBox({
      title: '警告',
      message: h('p', { class: 'message-section' }, [
        h('i', { class: 'iconfont', style: 'color: #147BF4; font-size: 24px;', domProps: { innerHTML: '&#xe696;' } }),
        h('span', { style: 'color: var(--basic-font-color); font-size: 14px; font-weight: 400; margin-left: 10px;' }, msg)
      ]),
      dangerouslyUseHTMLString: true,
      customClass: 'hite-error-box',
      showCancelButton: false,
      confirmButtonText: '确定',
      callback: async (action) => {
        if (action === "confirm") {
          if (msg.includes("请重新登录")) {
            await this.$store.dispatch('user/clearOnLogout');
            // login入口
            toLoginPage();
          }

          if (options?.confirmFn) {
            options.confirmFn();
          }
        }
      },
    })
    .then(() => {
      return { action: "confirm" };
    })
    .catch((res) => {
      console.info("msg cancel", res);
      return { action: "cancel" };
    });
  },
  $hiteNotify(cfg = {}) {
    const customClassList = ["hite-notification", cfg.customClass];
    const customClass = customClassList.filter((cls) => cls).join(" ");

    const config = {
      ...cfg,
      customClass,
    };

    return this.$notify(config);
  },
  $showResults(args = {}) {
    const { title = "警告", msgs = [], unicode = "&#xe696;", options = {} } = args;
    const h = this.$createElement;
    return MessageBox({
      title,
      message: h("p", { class: "message-section" }, [
        h("i", {
          class: "iconfont",
          style: "color: #147BF4; font-size: 24px;",
          domProps: { innerHTML: unicode },
        }),
        h(
          "div",
          {
            style:
              "color: var(--basic-font-color); font-size: 14px; font-weight: 400; margin-left: 10px; max-height: 300px; overflow: auto;",
          },
          msgs.map((msg) => {
            return h("div", {}, msg);
          })
        ),
      ]),
      dangerouslyUseHTMLString: true,
      customClass: "hite-error-box",
      showCancelButton: false,
      confirmButtonText: "确定",
      ...options,
    })
      .then(() => {
        return { action: "confirm" };
      })
      .catch((res) => {
        console.info("msg cancel", res);
        return { action: "cancel" };
      });
  },
  $zoom(args = {}) {
    // #app-main 预定义app-main
    const appMain = document.getElementById("app-main");
    const {
      zoomDom,
      cb,
      className = "",
      container = appMain.children[0],
    } = args;
    // fragment放置元素
    const fragment = document.createDocumentFragment();

    // 放置zoom内容的容器
    const zoomTarget = document.createElement("div");
    const classList = ["zoom-target", className].filter((cls) => cls);
    // 固定类名，会在公共的index.scss中定义
    zoomTarget.className = classList.join(" ");

    // 占位元素,用于记录zoomDom的位置
    const placeholderDom = document.createElement("div");

    // 存储容器到私有属性，用于zoomOut时销毁
    this._zoomTarget = zoomTarget;
    // 存储zoomDom到私有属性，用于zoomOut时放置回原位置
    this._zoomDom = zoomDom;
    // 存储placeholderDom到私有属性，用于zoomOut时放置回原位置
    this._placeholderDom = placeholderDom;

    // cb中可对容器进行一些处理
    if (typeof cb === "function") {
      cb({ zoomTarget });
    }

    zoomDom.parentNode.insertBefore(placeholderDom, zoomDom);
    zoomTarget.appendChild(zoomDom);
    fragment.appendChild(zoomTarget);
    container.appendChild(fragment);
  },
  $zoomOut() {
    const parentDom = this._placeholderDom.parentNode;
    // zoomDom放置回原父dom
    parentDom.insertBefore(this._zoomDom, this._placeholderDom);

    // 销毁zoomTarget
    removeElement(this._zoomTarget);
    // 销毁placeholderDom
    removeElement(this._placeholderDom);

    this._zoomTarget = null;
    this._zoomDom = null;
    this._placeholderDom = null;
  },
  $commonHiteConfirm(params = {}) {
    const {
      text = "确认吗",
      title = "提示",
      confirmButtonText = "确定",
      cancelButtonText = "取消",
      showCancelButton = true,
    } = params;

    return this.$hiteConfirm(text, title, {
      confirmButtonText,
      cancelButtonText,
      type: "warning",
      showCancelButton,
    })
      .then(() => {
        return { action: "confirm" };
      })
      .catch(() => {
        this.$message({
          type: "info",
          message: "已取消操作",
        });
        return { action: "cancel" };
      });
  },
  $customHiteConfirm(params = {}) {
    const {
      text = "确认吗",
      title = "提示",
      confirmButtonText = "确定",
      cancelButtonText = "取消",
      showCancelButton = true,
      buttons = [],
    } = params;

    return this.$hiteConfirm(text, title, {
      confirmButtonText,
      cancelButtonText,
      type: "warning",
      showCancelButton,
      buttons,
    })
      .then((action) => {
        return { action };
      })
      .catch(() => {
        this.$message({
          type: "info",
          message: "已取消操作",
        });
        return { action: "cancel" };
      });
  },
  async $getResourceInfo(args = {}) {
    const { form = this.__getMetaForm("Resource", "RESOURCE", "config"), id } =
      args;

    const result = { success: false, deleted: false, res: null,data: null, message: "" };

    try {
      const res = await formDataService.get(form, id);

      if (res.status == 200) {
        result.success = true;
        result.data = getObject(res.data);
      } else if (res.status == 404) {
        result.deleted = true;
      }

      result.res = res;
      result.message = res.message;
    } catch (error) {
      result.message = error.message;
    }

    return result;
  },
  $isResourceDeleted({ form, id }) {
    return formDataService.get(form, id).then((res) => {
      const data = getObject(res.data);
      const hasResource = res.status == 200 && data.label;
      const resourceDeleted = res.status == 404 || !data.label;
      const result = { resourceStatus: "", res };

      if (hasResource) {
        result.resourceStatus = "exist";
      } else if (resourceDeleted) {
        result.resourceStatus = "deleted";
      } else {
        result.resourceStatus = "requestFailed";
      }
      return result;
    });
  },
  async $toResourceDetail(data) {
    const formName = this.__getMetaForm("Resource", "RESOURCE", "config");
    const { id, metaClass } = data;

    const { resourceStatus, res } = await this.$isResourceDeleted({
      form: formName,
      id,
    });

    if (resourceStatus === "exist") {
      this.$toPage({
        name: "resourceView",
        params: {
          meta: metaClass,
          template: "resource",
          id,
        },
      });
    } else if (resourceStatus === "deleted") {
      this.$message.warning("该资源已删除");
    } else if (resourceStatus === "requestFailed") {
      this.$error("读取资源失败", res);
    }
  },
  async $getAlarmRule(args = {}) {
    const { id } = args;
    const result = { success: false, res: null, data: null, message: "" };

    try {
      const res = await netStormSetting.getInfo(id);

      if (res.status == 200) {
        result.success = true;
        result.data = res.data;
      }
    } catch (err) {
      result.message = err.message;
    }

    return result;
  },
  async $getAlarmInfo(args = {}) {
    const { id } = args;
    const result = { success: false, res: null, data: null, message: "" };

    try {
      const res = await alarmService.getAlarm(id);

      if (res.status == 200) {
        result.success = true;
        result.data = res.data;
      }
    } catch (err) {
      result.message = err.message;
    }

    return result;
  },
  async $toAlarmDetail(args = {}) {
    const { id } = args;
    const { success, data, message } = await this.$getAlarmInfo({ id });

    if (success) {
      if (data) {
        this.$toPage({
          name: "alarmDetail",
          params: { id },
        });
      } else {
        this.$errorTip("告警已删除");
      }
    } else {
      this.$errorTip(message);
    }
  },
  $isIpDeleted(params = {}) {
    const defaultModel = {
      pageNum: 1,
      pageSize: 12,
      filters: [],
      order: "",
      sort: { column: "updatedTime", order: "desc" },
    };
    let { ips, meta = "Resource", model = defaultModel } = params;
    const formName = this.__getMetaForm(meta, "RESOURCE", "config");

    if (formName == null || formName == "") {
      return;
    }

    model = JSON.parse(JSON.stringify(model));

    if (ips) {
      model.filters.push({
        column: "ip",
        comparison: "IN",
        params: ips,
        condition: "AND",
        meta: false,
        type: "ip",
      });
    }

    return formDataService.page(formName, model, meta).then((res) => {
      let result = { res, status: "" };

      if (res.status === 200) {
        if (res.data && typeof res.data.total === "number") {
          if (res.data.total > 0) {
            result.status = "exist";
          } else {
            result.status = "deleted";
          }
        }
      } else {
        result.status = "requestFailed";
      }
      return result;
    });
  },
  $setVisitedView(view) {
    store.dispatch("tagsView/updateVisitedView", view);
  },
  $updateVisitedView: debounce(function (view) {
    store.dispatch("tagsView/updateVisitedView", view);
  }, 300),
  // 判断是否显示导出按钮（性能管理列表、资源管理列表都在用）
  $isShowExportButton(args = {}) {
    const { currentName } = args;
    const includesParentMetas = ["network", "server"]; // 父类
    const includesChildMetas = [
      "bmc",
      "hubDevice",
      "snmpDevice",
      "ipDevice",
      "macDevice",
      "unknownSwitch",
      "switch",
      "ipDevice",
    ]; // 子类
    // 判断是否为父类
    const isTargetParentMeta = includesParentMetas.some((resourceClass) =>
      this.__isMeta(currentName, resourceClass)
    );
    // 判断是否为子类
    const isTargetChildMeta = includesChildMetas.includes(currentName);

    // 判断是否为父类或子类
    if (isTargetParentMeta || isTargetChildMeta) {
      return true;
    }
    return false;
  },
  $translateOrganizationName(args = {}) {
    const { id } = args;

    let name = id;
    const organizationTree = getArray(this.$store.state.organization.organizationTree);

    preorderTraversal({
      root: organizationTree,
      cb: ({ node, parentList }) => {
        const finded = node.id === Number(id);

        if (finded) {
          name = [...parentList, node].map((item) => item.name).join("/");
        }

        return finded;
      },
    });

    return name;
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
  findFormBody(vc) {
    if(vc && vc.myName === 'formBody') {
      return vc
    }
    if(!vc.$parent) {
      return
    }
    return this.findFormBody(vc.$parent)
  },
  revalidateBodyForm() {
    const formBody = this.findFormBody(this)
    formBody.resetValidateForm()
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
  $filterTreeNode(args = {}) {
    // 树组件过滤函数
    const { value, data, node, labelProp } = args;

    if (!value) return true;

    // 将labelProp统一转为数组形式
    const props = Array.isArray(labelProp) ? labelProp : [labelProp || "label"];
    const searchValue = (value || "").toString().trim().toUpperCase();

    // 检查是否有任意一个属性值匹配搜索内容
    return props.some((prop) => {
      // 获取节点标签值
      let nodeValue = "";
      if (typeof prop === "function") {
        nodeValue = prop(data);
      } else if (prop && data) {
        nodeValue = data[prop];
      }

      // 检查节点值是否匹配搜索值（不区分大小写）
      return (
        nodeValue != null &&
        nodeValue !== "" &&
        nodeValue.toString().trim().toUpperCase().includes(searchValue)
      );
    });
  },
  $hasPermission(code) {
    const permissions = store.getters.permissions
    if (permissions) {
      if (permissions.includes(code)) {
        return true
      }
    }
    return false
  },
  $ifLikeAdministrator() {
    // 判断是否是系统管理员类型
    const roles = getArray(store.getters.roles);
    const hasAdminRole = roles.some((role) => {
      return ["administrator", "cmdbAdmin"].includes(role);
    });
    return hasAdminRole;
  },
  $isIpRangeRole() {
    const ipRange = getArray(store.getters.userInfo.ipRange);
    return ipRange.length > 0
  },
  $isResourceRole() {
    return store.getters.userInfo?.resource?.length > 0
  },
  // 判断ip是否在ipRange中
  $includesIpRange: utils.includesIpRange,
  __newFilter({ column, comparison, params, condition, type }) {
    return filterUtils.newFilter({ column, comparison, params, condition, type })
  },
  __andFilter(source, { column, comparison, params, type }) {
    return filterUtils.andFilter(source, { column, comparison, params, type });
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
  __isEmptyStrOrNull(value) {
    return value == null || value === "";
  },

  __getMetaClass(name, template) {
    let metaClass = meta.getMetaClass(name, template);
    if (metaClass != null) {
      return JSON.parse(JSON.stringify(metaClass));
    } else {
      return null;
    }
  },
  __getMetaClassByLabel({ label }) {
    let metaClass = meta.getMetaClassByLabel({ label });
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
      // let type = this.__getMetaClass(name, template); // 直接多次调用__getMetaClass可能产生卡顿问题
      let type = meta.getMetaClass(name, template);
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
  // 获取祖先节点
  __getMetaBloods(name, template) {
    if (name != null && name != "") {
      return meta.getBloods(name, template);
    } else {
      return [];
    }
  },
  // 获取兄弟节点
  __getMetaSiblings(name) {
    if (name == null || name == "") {
      return [];
    }
    let metaInfo = meta.getMetaClass(name);
    if(!metaInfo || !metaInfo.parent) {
      return []
    }
    return meta.getMetaClass(metaInfo.parent).children
  },
  __getMetaIcon(name) {
    if (name == null || name == "") {
      return "";
    }
    // let type = this.__getMetaClass(name);
    let type = meta.getMetaClass(name);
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
    if (list != null && list.length > 0) {
      for (let res of list) {
        if (res.icon == null || res.icon == "") {
          res.icon = this.__getMetaIcon(res.metaClass);
          let mmic = meta.getMMIcon(res.manufacturer, res.model);
          if (mmic != null) {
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
    return this.$$hiteConfig.alarm.config.alarmLevelColor[level]
  },
  __getAlarmLevelColorValue(level) {
    return this.$$hiteConfig.alarm.config.alarmLevelColorValue[level]
  },
  __getAlarmLevelBorder(level) {
    return this.$$hiteConfig.alarm.config.alarmLevelBorder[level]
  },
  __getAlarmLevelBgColor(level) {
    return this.$$hiteConfig.alarm.config.alarmLevelBgColor[level]
  },
  __getTopoAlarmLevel() {
    const alarmOptions = this.__getEnum('monitor_detector_level')?.options;
    const alarmLevelObj = {
      1: { color: "#44B2FF", name: "hint", label: "提示" },
      2: { color: "#D9C300", name: "general", label: "警告" },
      3: { color: "#F88240", name: "lurgency", label: "普通" },
      4: { color: "#AC2DE9", name: "senior", label: "高级" },
      5: { color: "#F84040", name: "urgency", label: "紧急" },
    };

    alarmOptions.forEach(item => {
      alarmLevelObj[Number(item.value)] = {
        ...alarmLevelObj[Number(item.value)],
        // name: this.$$hiteConfig.alarm.config.alarmLevelColor[item.value],
        label: item.label,
        color: this.$$hiteConfig.alarm.config.alarmLevelColorValue[item.value],
        level: item.value
      };
    })

    return alarmLevelObj;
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
  //时间戳格式化，diff单位：毫秒
  __formatDiff(diff) {
    if (diff == null || diff === '') {
      return ''
    }
    diff = Math.ceil(Number(diff) / 1000) // 测试要求秒往上取整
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
    let result = ''
    if (d > 0) {
      result += d + "天"
    }
    if (h > 0) {
      result += h + "时"
    }
    if (m > 0) {
      result += m + "分"
    }
    if (s > 0) {
      result += s + "秒"
    }
    return result
    // if(d > 0) {
    //   return d + "天" + h + "时" + m + "分" + s + "秒"
    // } else if(h > 0) {
    //   return h + "时" + m + "分" + s + "秒"
    // } else if(m > 0) {
    //   return m + "分" + s + "秒"
    // } else  if(s > 0) {
    //   return s + "秒"
    // } else {
    //   return ''
    // }
  },
  // time 单位 s
  __formatTimeDifference({ time }) {
    if (time == null || time == "") {
      return "";
    }

    let d = 0;
    let h = -1;
    let m = -1;
    let s = -1;
    if (time < 60) {
      s = time
    } else if (3600 > time && time >= 60) {
      m = Math.floor(time / 60)
      s = (time - m * 60)
    } else if (86400 > time && time >= 3600) {
      h = Math.floor(time / 3600)
      m = Math.floor((time - h * 3600) / 60)
      s = time - h * 3600 - m * 60
    } else if (time >= (86400)) {
      d = Math.floor(time / 86400)
      h = Math.floor((time - d * 86400) / 3600)
      m = Math.floor((time - d * 86400 - h * 3600) / 60)
      s = time - d * 86400 - h * 3600 - m * 60
    }
    let result = ''
    if (d > 0) {
      result += d + "天"
    }
    if (h > 0) {
      result += h + "时"
    }
    if (m > 0) {
      result += m + "分"
    }
    if (s > 0) {
      result += s + "秒"
    }
    return result
  },

  //时间戳格式化，diff单位：毫秒
  __formatDiffMs(diff) {
    if (diff == null || diff === '') {
      return ''
    }
    const originalDiff = diff;
    diff = Decimal(diff).div(1000);

    let d = 0;
    let h = -1;
    let m = -1;
    let s = -1;
    // 小于1秒，直接返回毫秒
    if (diff < 1) {
      return originalDiff + "ms"
    } else if (diff < 60) {
      s = diff
    } else if (3600 > diff && diff >= 60) {
      m = Math.floor(diff / 60)
      s = (diff * 1000 - m * 60 * 1000) / 1000
    } else if (86400 > diff && diff >= 3600) {
      h = Math.floor(diff / 3600)
      m = Math.floor((diff - h * 3600) / 60)
      s = (diff * 1000 - h * 3600 * 1000 - m * 60 * 1000) / 1000
    } else if (diff >= (86400)) {
      d = Math.floor(diff / 86400)
      h = Math.floor((diff - d * 86400) / 3600)
      m = Math.floor((diff - d * 86400 - h * 3600) / 60)
      s = (diff * 1000 - d * 86400 * 1000 - h * 3600 * 1000 - m * 60 * 1000) / 1000
    }
    let result = ''
    if (d > 0) {
      result += d + "天"
    }
    if (h > 0) {
      result += h + "时"
    }
    if (m > 0) {
      result += m + "分"
    }
    if (s > 0) {
      result += s + "秒"
    }
    return result
    // if(d > 0) {
    //   return d + "天" + h + "时" + m + "分" + s + "秒"
    // } else if(h > 0) {
    //   return h + "时" + m + "分" + s + "秒"
    // } else if(m > 0) {
    //   return m + "分" + s + "秒"
    // } else  if(s > 0) {
    //   return s + "秒"
    // } else {
    //   return ''
    // }
  },
  __formatDuration(time1, time2) {
    if (time1 == null || time1 === '') {
      return ''
    }
    if (time2 == null) {
      time2 = parseInt(new Date().getTime());
    }
    if(time2 <= time1) {
      return "1秒"
    }
    return this.__formatTimeDifference({ time: Math.ceil((time2 - time1) / 1000) })
    // if(d > 0) {
    //   return d + "天" + h + "时" + m + "分" + s + "秒"
    // } else if(h > 0) {
    //   return h + "时" + m + "分" + s + "秒"
    // } else if(m > 0) {
    //   return m + "分" + s + "秒"
    // } else  if(s > 0) {
    //   return s + "秒"
    // } else {
    //   return ''
    // }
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
  __translateColumn(column) {
    return filterUtils.translateColumn(column);
  },
  __ends(str, suffix) {
    return utils.endsWith(str, suffix);
  },
  // 根据指标项是否在factor_1024.json配置文件中，判断 divisor，最多保留2位小数
  __indicatoItemFormatUnitNumber({ indicatorName, itemName, value, unit, defalutValue }) {
    let divisor = 1000
    if (factorJson[indicatorName] && factorJson[indicatorName].includes(itemName)) {
      divisor = 1024
    }
    return this.__tFormatUnitNumber({ value: value, unit: unit, defalutValue: defalutValue, divisor: divisor })
  },
  //数据千进制，最多保留2位小数
  __tFormatUnitNumber({ value, unit, defalutValue = 0, divisor = 1000 }) {
    if (unit == null || unit == "") {
      value = parseInt(value * 100) / 100
      if (Number.isNaN(value)) {
        return this.__delNaN(defalutValue, unit)
      }
      return value;
    } else {
      let str = "";
      if (value == null) {
        if (defalutValue == null) {
          str = unit;
        } else {
          str = defalutValue + unit;
        }
      } else if (unit.toLowerCase() == 's') { //秒就不进行转换了
        value = parseInt(value * 100) / 100
        if (Number.isNaN(value)) {
          return this.__delNaN(defalutValue, unit)
        }
        str = value + unit;
      } else if (unit.toLowerCase() == 'ms') { //ms最多转换为s
        value = Number(value)
        if (Number.isNaN(value)) {
          return this.__delNaN(defalutValue, unit)
        }
        if (value > 1000) {
          value = value / 1000
          str = parseInt(value * 100) / 100 + 's';
        } else {
          str = parseInt(value * 100) / 100 + unit;
        }
      } else if (unit == '1/100秒') { // 1/100秒转成秒
        value = Number(value)
        if (Number.isNaN(value)) {
          return this.__delNaN(defalutValue, unit)
        }
        value = parseInt(value / 100)
        str =  value + '秒'
      } else {
        value = Number(value)
        if (Number.isNaN(value)) {
          return this.__delNaN(defalutValue, unit)
        }
        str = this.__tFormatNumber({ value, unit, divisor });
      }
      return str;
    }
  },
  // 最多保留2位小数
  __tFormatNumber({ value = 0, unit, divisor = 1000 }) {
    if (value > divisor) {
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
        v = (v / divisor);
        return this.__tFormatNumber({ value: v, unit: u, divisor });
      }
    }
    let str = parseInt(value * 100) / 100;
    const reg = /([kmgtp]?)(bytes?)/i
    if (reg.test(unit)) {
      const ret = reg.exec(unit)
      const magnitudeStr = ret[1]
      const unitStr = ret[2]
      if (unitStr != null) {
        return str + unit.replaceAll(magnitudeStr, magnitudeStr.toLocaleUpperCase()).replaceAll(unitStr, 'B')
      } else {
        return str + unit.replaceAll(magnitudeStr, 'B')
      }
    } else {
      return str + unit;
    }
  },
  __delNaN(defalutValue, unit) {
    if (defalutValue == null) {
      return unit;
    } else {
      return '--' + unit;
    }
  },
  /**
   * 根据指标项是否在factor_1024.json配置文件中，判断 divisor，最多保留2位小数
   * @param {Object} params - 参数对象
   * @param {number} params.value - 需要格式化的值
   * @param {boolean} [params.isSigFigValue=false] - 是否是有效数字
   * @param {boolean} [params.remove0FromEnd=true] - 是否删除末尾的0
   * @returns {string} - 格式化后的值
   */
  __toFixed(params = {}) {
    const { value, isSigFigValue = false, remove0FromEnd = true, defaultValue = 0 } = params;

    if (this.__isEmptyStrOrNull(value)) {
      return defaultValue;
    }

    let { fixed = 2 } = params;

    if (isSigFigValue) {
      fixed = this.__getDecimalPlaces({ num: value, defaultFractionDigits: fixed })
    }

    let result = value.toFixed(fixed);

    if (remove0FromEnd) {
      result = `${Number(result)}`
    }

    return result;
  },
  __formatUnit(args = {}) {
    let formattedValue = "";
    let { unit, indicatorName, itemName, value } = args;

    if (unit) {
      formattedValue = this.__indicatoItemFormatUnit({
        indicatorName,
        itemName,
        value,
        unit,
      });
    } else {
      // 判断是否是基本信息的运行时长
      if (isSystemUpTime({ indicatorName, itemName })) {
        // 是，则默认单位为 '1/100秒'
        unit = "1/100秒";

        formattedValue = this.__indicatoItemFormatUnit({
          indicatorName,
          itemName,
          value,
          unit,
        });
      } else {
        formattedValue = value;
      }
    }

    return formattedValue;
  },
  // 根据指标项是否在factor_1024.json配置文件中，判断 divisor，数据千进制
  __indicatoItemFormatUnit({ indicatorName, itemName, value, unit, defalutValue, fixed = 2 }) {
    let divisor = 1000
    if (factorJson[indicatorName] && factorJson[indicatorName].includes(itemName)) {
      divisor = 1024
    }
    return this.__tFormatUnit({ value: value, unit: unit, defalutValue: defalutValue, fixed: fixed, divisor: divisor })
  },
  //数据千进制
  __tFormatUnit({ value, unit, defalutValue = 0, fixed = 2, divisor = 1000 }) {
    if (unit == null || unit == "") {
      value = Number(value)
      if (Number.isNaN(value)) {
        return this.__delNaN(defalutValue, unit)
      }
      return value !== 0 ? this.__toFixed({ value, fixed }) : 0;
    } else {
      let str = "";
      if (value == null) {
        if (defalutValue == null) {
          str = unit;
        } else {
          str = defalutValue + unit;
        }
      } else if (unit.toLowerCase() == 's') { //秒就不进行转换了
        value = Number(value)
        if (Number.isNaN(value)) {
          return this.__delNaN(defalutValue, unit)
        }
        str = (value !== 0 ? this.__toFixed({ value, fixed }) : 0) + unit;
      } else if (unit.toLowerCase() == 'ms') { //ms最多转换为s
        value = Number(value)
        if (Number.isNaN(value)) {
          return this.__delNaN(defalutValue, unit)
        }
        if (value > 1000) {
          value = value / 1000
          str = this.__toFixed({ value, fixed }) + 's';
        } else {
          str = (value !== 0 ? this.__toFixed({ value, fixed }) : 0) + unit;
        }
      } else if (unit == '1/100秒') { // 1/100秒转成秒
        value = Number(value)
        if (Number.isNaN(value)) {
          return this.__delNaN(defalutValue, unit)
        }
        value = parseInt(value / 100)
        str =  value + '秒'
      } else {
        value = Number(value)
        if (Number.isNaN(value)) {
          return this.__delNaN(defalutValue, unit)
        }
        str = this.__tFormat({ value, unit, fixed, divisor });
      }
      return str;
    }
  },
  __tFormat({ value = 0, unit, fixed = 2, divisor = 1000 }) {
    if (value > divisor) {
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
        v = this.__toFixed({ value: v / divisor, fixed })
        v = Number(v)
        return this.__tFormat({ value: v, unit: u, fixed, divisor });
      }
    }
    let str = (value !== 0 ? this.__toFixed({ value, fixed }) : 0) + "";
    if (str.endsWith(".00")) {
      str = str.substring(0, str.length);
    }

    const reg = /([kmgtp]?)(bytes?)/i
    if (reg.test(unit)) {
      const ret = reg.exec(unit)
      const magnitudeStr = ret[1]
      const unitStr = ret[2]
      if (unitStr != null) {
        return str + unit.replaceAll(magnitudeStr, magnitudeStr.toLocaleUpperCase()).replaceAll(unitStr, 'B')
      } else {
        return str + unit.replaceAll(magnitudeStr, 'B')
      }
    } else {
      return str + unit;
    }

  },
  __getAvatar(account) {
    let info = store.getters.accountsCache[account];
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
    const dictionaryCache = store.getters.dictionaryInfo;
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
  _getEnumValueByLabel(name, label) {
    let dict = this.__getEnum(name);
    if (label != null && dict != null && dict.options != null) {
      for (let op of dict.options) {
        if (label === op.label) {
          return op.value;
        }
      }
    }
    return;
  },
  __getOptions(name) {
    let em = this.__getEnum(name);
    if (em == null) {
      return [];
    } else {
      return em.options;
    }
  },
  //filterPanel表达式验证
  _filterPanelValidator({ expressions, columnName = "属性名称", comparisonName = "比较符", paramsName = "参数" }) {
    return (rule, value, callback) => {
      if (!expressions.filters || expressions.filters.length === 0) {
        callback(new Error('请添加数据'));
      } else {
        for (const filter of expressions.filters) {
          if (!filter.column) {
            callback(new Error('有' + columnName + '漏选'));
            return
          } else if (!filter.comparison) {
            callback(new Error('有' + comparisonName + '漏选'));
            return
          } else if (filter.comparison != 'IS_N' && filter.comparison != 'IS_NN' && (filter.params == null || filter.params === '' || filter.params.length === 0)) {
            callback(new Error('有' + paramsName + '未填'));
            return
          }
        }
        callback();
      }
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
      document.body.appendChild(a); // 修复firefox中无法触发click
      a.click();
      document.body.removeChild(a)
    }
  },

  $download(service, url) {
    url = service + url;
    let token = store.getters.token;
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

  // 导出txt方法
  $downloadTXT(params = {}) {
    const { filename, text } = params;
    var element = document.createElement("a");
    element.setAttribute(
      "href",
      "data:text/plain;charset=utf-8," + encodeURIComponent(text)
    );
    element.setAttribute("download", filename + ".txt");
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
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
  changeType(val, enumValue) {
    if (val.dataType === "number") {
      enumValue = +enumValue;
    } else if (val.dataType === "boolean" && enumValue === "true") {
      enumValue = true;
    } else if (val.dataType === "boolean" && enumValue === "false") {
      enumValue = false;
    }
    return enumValue
  },
  $getTrapRecognize(oids) {
    return new Promise((resolve, reject) => {
      mibOidService.getOidTransferByOid(oids).then(res => {
        if(res.status == 200) {
          resolve(res.data)
        } else {
          reject(res.message)
        }
      })

    })
  },
  // 检查当前组件是否在对话框中
  checkDialogContext() {
    let parent = this.$parent;

    while (parent) {
      if (parent.$options.name === "ElDialog") {
        return true;
      }

      parent = parent.$parent;
    }

    return false;
  },
  getWorkingStateColor(state) {
    let cls = "";

    if (state === "online") {
      cls = "green-column";
    } else if (state === "offline") {
      cls = "red-column";
    } else {
      cls = "gray-column";
    }

    return cls;
  },
  getOnlineStatusClassName(status) {
    let cls = "";

    if (["1", 1].includes(status)) {
      cls = "green-column";
    } else if (["0", 0].includes(status)) {
      cls = "red-column";
    } else if (["-1", -1].includes(status)) {
      cls = "unknown-column";
    }

    return cls;
  },
  // 是否是新增模式
  $ifAddMode(routeName) {
    return routeName?.toLowerCase().includes("add");
  },
  // 是否是编辑模式
  $ifEditMode(routeName) {
    return routeName?.toLowerCase().includes("edit");
  },
  // 是否是详情只读模式
  $ifDetailMode(routeName) {
    return routeName?.toLowerCase().includes("detail");
  },
}
