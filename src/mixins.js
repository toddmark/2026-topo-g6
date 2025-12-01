import Vue from "vue";
import { mapState } from "vuex";
import {
  getOpenPageParams,
  bindFromRouteToNextPageVnode,
  getBackPageParams,
} from "@/utils/fromRoute";
import {
  getNumber,
  getArray,
  getToRouteName,
  getToRouteParamsAndQuery,
} from "@/utils/index";
import { preorderTraversal } from "@/utils/tree";
import store from "@/store/index.js";
import menuChildren from "@/api/data/menuChildren.json";
import utils from "@/utils/utils";

const { uuid } = utils;

// 全局混入，关闭tab时清除组件缓存
Vue.mixin({
  beforeRouteLeave(to, from, next) {
    //console.log("leave to", to);
    localStorage.setItem(
      "lastView",
      window.location.origin + window.location.pathname + "#" + to.fullPath
    );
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
    next((vm) => {
      bindFromRouteToNextPageVnode({ to, from, vm });
    });
  },
  data() {
    return {
      $pageDirty: false,
      $$banMessage: false,
      $$dirtyInfo: "页面有未保存的更改，确定要离开么?",
      // 在 Vue 中，以$、_开头的属性，例如：$private、_private；它们是不会被 Vue 代理
      unsave: false,
      unsaveCloseInfo: "页面有未保存的更改，确定要离开么?",
      unwatchList: [],
      unwatchMap: new Map(),
      unsaveObj: {},
    };
  },
  computed: {
    ...mapState({
      $$bubble: state => state.app.bubble,
    }),
    $$theme() {
      return this.$store.getters.theme;
    },
    $$colors() {
      return [
        '#4BC53F',
        '#2F8FFF',
        '#8C6BB3',
        '#F46B5E',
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
      // 大屏和小屏的分页配置
      if (this.$$bigScreen) {
        return this.$$bigScreenPageSizes;
      } else {
        return this.$$smallScreenPageSizes;
      }
    },
    $$bigScreen() {
      const { lowResolution, zoom } = this.$store.state.app;
      let height = window.innerHeight;
      let minHeight = 850;

      // 低分辨率下，根据缩放比例调整最小高度
      if (lowResolution) {
        minHeight *= zoom;
      }

      return height > minHeight;
    },
    // 大屏页面分页配置
    $$bigScreenPageSizes() {
      const { lowResolution } = this.$store.state.app;
      return lowResolution ? [20, 30, 50, 100] : [15, 30, 50, 100];
    },
    // 小屏页面分页配置
    $$smallScreenPageSizes() {
      const { lowResolution } = this.$store.state.app;
      return lowResolution ? [15, 20, 50, 100] : [10, 20, 50, 100];
    },
    $$organizationTree() {
      return store.getters.organizationTree
    },
    $$isInIframe() {
      return store.getters.isInIframe;
    },
  },
  methods: {

    $uuid: uuid,
    $backPage(params = {}) {
      const toPageParams = getBackPageParams({ vm: this, ...params });

      if (toPageParams) {
        this.__toPage(toPageParams);
      }
    },
    $isDevMode() {
      let user = this.$store.getters.userInfo;
      const isDevAccount = user.name === "dev";
      const isDevMode = sessionStorage.getItem("devMode") === "devManager";
      return isDevAccount || isDevMode;
    },
    openPageWidthParams(args = {}) {
      this.$nextTick(() => {
        const { vm, to, close } = args;
        const openParams = getOpenPageParams({ vm, to, close });
        this.__toPage(openParams);
      });
    },
    $toPage(to, close) {
      const { name: fromRouteName } = this.$route;
      const toRouteName = getToRouteName({ to });
      // 判断是否 to 的路由是否是 from 的子路由
      const children = getArray(menuChildren[fromRouteName]);
      const isChildren = children.find(
        (child) => child.name === toRouteName
      );

      // 如果是子路由，直接打开
      if (isChildren) {
        this.openPageWidthParams({ vm: this, to, close });
      } else if (this.$$isInIframe && this.$$bubble) {
        const { params, query } = getToRouteParamsAndQuery({ to });
        const target = this.$router.resolve({ name: toRouteName, params, query });
        const { href, route } = target;
        const { meta } = route;
        const { pRouteNames } = meta;
        const data = {
          type: "hite-outer-pagechange",
          href,
          parentPath: `/${pRouteNames.join('/')}`,
          to: {
            name: route.name,
            params: route.params,
            query: route.query,
            fullPath: route.fullPath,
          },
          close,
        };
        console.log(data);
        window.top.postMessage(data, "*");
      } else {
        this.openPageWidthParams({ vm: this, to, close });
      }
    },
    __toPage(params = {}) {
      let { to, close } = params;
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

      const toNextPage = () => {
        if (close) {
          this.__switchPage({ to });
        } else {
          this.$router.push(to);
        }
      };

      if (close) {
        if (this.$pageDirty == true) {
          this.$hiteConfirm(this.unsaveCloseInfo, "提示", {
            cancelButtonClass: "el-button--mini",
            confirmButtonClass: "el-button--mini",
            cancelButtonText: "取消",
            confirmButtonText: "确定",
            type: "warning",
          })
            .then(() => {
              toNextPage();
            })
            .catch((err) => {});
        } else {
          toNextPage();
        }
      } else {
        toNextPage();
      }
    },
    __switchPage(params = {}) {
      const { to } = params;
      this.__deleteCache();
      this.$router.push(to);
    },
    findAppMain(arr) {
      let fd = null;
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
      rt = rt || this.$route;
      this.$deleteStore(rt);
      let root = this.$root;
      let appMain = this.findAppMain(root.$children);
      this.$deleteCache(rt.path, appMain);
    },
    $closeCurrent(callback) {
      // 关闭当前页，地址栏就是本页面
      if (this.$pageDirty) {
        this.$hiteConfirm(this.unsaveCloseInfo, "提示", {
          cancelButtonClass: "el-button--mini",
          confirmButtonClass: "el-button--mini",
          cancelButtonText: "取消",
          confirmButtonText: "确定",
          type: "warning",
        })
          .then(() => {
            this.__deleteCache();
            callback && callback();
          })
          .catch((err) => {});
      } else {
        this.__deleteCache();
        callback && callback();
      }
    },
    $closePage(routeInfo, callback) {
      // 关闭页面，不一定当前页面就是当前页
      let root = this.$root;
      let appMain = this.findAppMain(root.$children);
      const instance = this._findRouterComponentInstance(
        routeInfo.path,
        appMain
      );
      if (!instance) {
        return;
      }
      if (instance.unsave) {
        this.$hiteConfirm(this.unsaveCloseInfo, "提示", {
          cancelButtonClass: "el-button--mini",
          confirmButtonClass: "el-button--mini",
          cancelButtonText: "取消",
          confirmButtonText: "确定",
          type: "warning",
        })
          .then(() => {
            this.__deleteCache(routeInfo);
            callback && callback();
          })
          .catch((err) => {});
      } else {
        this.__deleteCache(routeInfo);
        callback && callback();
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
      const visitedViewsGroup = this.$store.state.tagsView.visitedViewsGroup;
      for (let [path, arr] of visitedViewsGroup) {
        if (arr) {
          arr.forEach((route) => {
            if(arr.length>1) {
              if (route.path.includes(path)) {
                this.__deleteCache(route);
              }
            }
          });
        }
      }
      this.$store.dispatch("tagsView/clearGroup");
    },
    $refreshPage(view, options = null) {
      let to = this.$route;
      let root = this.$root;
      let appMain = this.findAppMain(root.$children);

      if (options) {
        this.$store.state.tagsView.refreshPath = options;
        if (options.action !== 'refresh') {
          this.$deleteCache(view.path, appMain);
        }
      } else {
        this.$deleteCache(view.path, appMain);
      }
      let { fullPath } = to;
      // 如果操作是删除其他标签页，那么不刷新当前 //http://192.168.7.24:8585/browse/NMS2-9329
      if (options === null || options?.action === 'refresh') {
        this.$router.replace({
          path: '/redirect' + fullPath
        });
      } else {
        // 但是要防止其他分组中的不刷新 // http://192.168.7.24:8585/browse/NMS2-9727
        this.$forceUpdate();
      }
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
          cvs.splice(i, 1);
          console.log("delete cvs:" + rt.name);
          break;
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
        if (
          c.$vnode &&
          c.$vnode.parent &&
          c.$vnode.parent.componentInstance &&
          c.$vnode.parent.componentInstance.cache
        ) {
          componentInstance = c.$vnode.parent.componentInstance;
        }
      }
      if (componentInstance == null) {
        return;
      }
      let cache = componentInstance.cache;
      let keys = componentInstance.keys;

      let key = "";
      keys.map((item) => {
        if (item == path) {
          key = item;
        }
      });
      if (cache[key]) {
        if (keys.length) {
          var index = keys.indexOf(key);
          if (index > -1) {
            keys.splice(index, 1);
          }
        }
        cache[key].componentInstance.$destroy(); // 执行组件的destory钩子函数
        cache[key] = null;
        delete cache[key];
        this.$store.dispatch("tagsView/removeGroupRoute", key);
      }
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
        if (typeof err === "object") {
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
        type: "warning",
      });
    },
    $batchInfo(params = {}) {
      const { data, type = "删除" } = params;

      if (this.$$banMessage == true) {
        return;
      }
      if (data == null) {
        return;
      }
      if (data.success == 0) {
        if (data.fail > 0) {
          const tip = [`${type}失败 ${data.fail} 条`];

          if (data.message) {
            tip.push(`失败原因：[${data.message}`);
          }

          this.$errorTip(tip.join("。"));
        } else {
          this.$success(`${type}成功`);
        }
      } else {
        if (data.fail == 0) {
          this.$errorTip(`成功${type} ${data.success} 条`);
        } else {
          const tip = [
            `${type}完成, 成功 ${data.success} 条, 失败 ${data.fail} 条`,
          ];

          if (data.message) {
            tip.push(`失败原因：[${data.message}`);
          }

          this.$errorTip(tip.join("。"));
        }
      }
    },
    $batchResult(params = {}) {
      const { data, type = "删除", resultParams = {} } = params;

      if (this.$$banMessage == true) {
        return;
      }
      if (data == null) {
        return;
      }
      if (data.success == 0) {
        if (data.fail > 0) {
          this.$showResults({
            msgs: [`${type}失败 ${data.fail} 条。失败原因：[${data.message}]`],
            ...resultParams,
          });
        } else {
          this.$success(`${type}成功`);
        }
      } else {
        if (data.fail == 0) {
          this.$showResults({
            msgs: [`成功${type} ${data.success} 条`],
            ...resultParams,
          });
        } else {
          this.$showResults({
            msgs: [
              `${type}完成, 成功 ${data.success} 条, 失败 ${data.fail} 条。失败原因: [${data.message}]`,
            ],
            ...resultParams,
          });
        }
      }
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
          this.$errorTip(
            "删除失败 " + data.fail + " 条 。失败原因: [" + data.message + "]"
          );
        } else {
          this.$success("删除成功");
        }
      } else {
        if (data.fail == 0) {
          this.$success("成功删除 " + data.success + " 条");
        } else {
          this.$errorTip(
            "删除完成, 成功 " +
              data.success +
              " 条, 失败 " +
              data.fail +
              " 条。失败原因: [" +
              data.message +
              "]"
          );
        }
      }
    },
    $operateInfo(data = {}) {
      const total = getNumber(data.total);
      const successCount = getNumber(data.successCount);
      const failCount = total - successCount;
      let message = `操作${total}条数据，成功${successCount}条`;

      if (failCount > 0) {
        message += `，失败${failCount}条`;
      }

      return message;
    },
    $watchPropsChange(props, callback) {
      if (Array.isArray(props)) {
        if (props && props.length > 0) {
          props.forEach((prop) => {
            const unwatch = this.$watch(
              prop,
              (newVal, oldVal) => {
                callback && callback(newVal, oldVal);
                this.unsave = true;
              },
              {
                deep: true,
              }
            );
            this.unwatchList.push(unwatch);
          });
        }
      } else {
        if (props != null && props != "") {
          const unwatch = this.$watch(
            [props],
            (newVal, oldVal) => {
              callback && callback(newVal, oldVal);
              this.unsave = true;
            },
            {
              deep: true,
            }
          );
          this.unwatchList.push(unwatch);
        }
      }
    },
    $addToWatchMap(args = {}) {
      const { props, callback } = args;

      if (!Array.isArray(props)) {
        if (this.__isNotEmpty(props)) {
          props = [props];
        }
      }

      if (Array.isArray(props)) {
        if (props && props.length > 0) {
          props.forEach((prop) => {
            const unwatch = this.$watch(
              prop,
              (newVal, oldVal) => {
                callback && callback(newVal, oldVal);
                this.$set(this.unsaveObj, prop, true);
              },
              {
                deep: true,
              }
            );
            this.$setUnwatchMap({ prop, unwatch });
          });
        }
      }
    },
    $setUnwatchMap(args = {}) {
      const { prop, unwatch } = args;
      this.unwatchMap.set(prop, { unwatch });
    },
    $deleteUnwatchMap(args = {}) {
      const { props } = args;

      if (!Array.isArray(props)) {
        if (this.__isNotEmpty(props)) {
          props = [props];
        }
      }

      if (Array.isArray(props)) {
        props.forEach((prop) => {
          const { unwatch } = this.unwatchMap.get(prop);

          unwatch();
          this.$set(this.unsaveObj, prop, false);
          this.unwatchMap.delete(prop);
        });
      }
    },
    $clearUnwatchMap() {
      const props = Array.from(this.unwatchMap.keys());
      this.$deleteUnwatchMap({ props });
      this.unwatchMap.clear();
    },
    // 根据组织名称匹配组织id
    $getOrgIdByOrgName(orgName) {
      let id = null;
      preorderTraversal({
        root: this.$$organizationTree,
        cb: ({ node, parentList }) => {
          const namePath = [...parentList, node]
            .map((item) => item.name)
            .join("/");
          const finded = namePath === orgName;

          if (finded) {
            id = node.id;
          }

          return finded;
        },
      });
      return id;
    },
  },
  beforeDestroy() {
    if (this.unwatchList && this.unwatchList.length > 0) {
      this.unwatchList.forEach((unwatch) => unwatch());
    }

    this.$clearUnwatchMap();
  },
});
