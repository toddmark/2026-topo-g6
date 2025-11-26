import { mapState, mapGetters } from "vuex";
import {
  Userbar,
  LeftMenu,
  AppMain,
  TagsView,
  NetStorm,
  ResourceFulled,
  DiscoverLicenseLimit,
  IframeApp,
  AccountChangeDialog,
  TokenExpiredDialog
} from "./components";

import ResizeMixin from "./mixin/ResizeHandler";
import Breadcrumb from "@/components/element-admin/Breadcrumb";
import ScreenLock from "@/app/components/screenLock/index.vue";
import BackButton from "./components/BackButton/index.vue";
import store from '@/store'
import * as echarts from 'echarts';
import {
  checkAutoplaySupport,
  setAudioDetectFlag,
  getAudioDetectFlag,
} from "@/utils/checkAutoplaySupport";
import { getObject, getArray, toLoginPage } from "@/utils/index";
import { levelOrderTraversal } from "@/utils/tree";
import { queryDeskChannel } from "./utils/request";
import { ignoreMenu } from "./constant";


const homePageMenu = {
  name: 'pandect',
  component: () => import('@/app/dashboard/index.vue'),
  title: '首页',
  alwaysShow: true,
  meta: { title: '首页', noCache: false, url: 'home/index.vue', navs: ['首页'] },
  children: []
}
export default {
  name: "frame",
  components: {
    Userbar,
    LeftMenu,
    AppMain,
    TagsView,
    Breadcrumb,
    NetStorm,
    ScreenLock,
    ResourceFulled,
    DiscoverLicenseLimit,
    IframeApp,
    BackButton,
    AccountChangeDialog,
    TokenExpiredDialog
  },
  data() {
    return {
      currentItems: [],
      currentTopNav: null,
      childrenMenus: {},
      menuItem: homePageMenu,
      tabData: {},
      includeViews: [],
      lwidth: 220,
      // isUnfold: true, // 是否展开状态
      beforeLastCloseWidth: -1,
      switchIcon: 'to-left',
      beforeLwidth: null,
      topics: ['meta_resource', 'meta_component'],
      accountRoleChangeTopic: null,
      sessionDeleteTopic: null,
      accountChangeVisible: false,
      tokenExpiredVisible: false,
      alarmInfo: {},
      detectAudioDialogData: {
        visible: false,
        resolve: null,
        reject: null,
      },
      systemLogoWidth: 38,
      menuChange: false
    }
  },
  mixins: [ResizeMixin],
  computed: {
    ...mapGetters(["token", "leftMenuSwitch"]),
    ...mapState({
      systemName: state => state.app.systemName,
      systemLogo(state) {
        const systemLogo = state.app.systemLogo
        if (systemLogo) {
          this.measureSystemLogoWidth(systemLogo)
        }
        return systemLogo
      },
    }),
    categories() {
      const data = JSON.parse(localStorage.getItem("menu"));
      let user = this.$store.getters.userInfo;
      let res = [];
      for (let i = 0; i < data.length; i++) {
        const devMode = sessionStorage.getItem('devMode')
        if (data[i].name == "dev" && user.name != "dev" && devMode != 'devManager') {
          continue;
        } else {
          res.push(data[i]);
        }
      }
      return res;
    },
    ifHasKnowledgeMenu() {
      const menus = getObject(this.$store.state.menus);
      const data = getArray(menus.data);
      let ifHasKnowledgeMenu = false;
      levelOrderTraversal({
        root: data,
        cb: ({ node }) => {
          ifHasKnowledgeMenu = node.name === "knowledge";
          return ifHasKnowledgeMenu;
        },
      });

      return ifHasKnowledgeMenu;
    },
    secMenu() {
      return this.$store.state.menus.childrenMenus || {};
    },
    showLeft() {
      const showLeft = store.getters.showLeftMenu
      if (!showLeft) {
        this.beforeLwidth = this.lwidth
        this.lwidth = 52
      } else {
        if (this.beforeLwidth) {
          this.lwidth = this.beforeLwidth
        }
      }
      return showLeft
    },
    isInIframe() {
      return this.$store.getters.isInIframe;
    }
  },
  watch: {
    "$route": {
      handler(val) {
        this.initLeftMenuSwitch();

        if (val != null && val.matched != null && val.matched.length > 0 && val.matched[0] != null) {
          let rt = val.matched[0].name;
          if (this.currentTopNav != rt) {
            this.initLeftMenu();
          }
        }
      },
      immediate: true
    }
  },
  created() {
    const userInfo = this.$store.getters.userInfo
    this.accountRoleChangeTopic = 'account_role_change_' + userInfo.id
    this.sessionDeleteTopic = 'session_delete_' + userInfo.id
    this.topics.push(this.accountRoleChangeTopic)
    this.topics.push(this.sessionDeleteTopic)
    this.initLeftMenu()
    this.initLeftMenuSwitch()
    this.initBubble();
  },
  mounted() {
    this.updateWidth()
    this.registerTheme()

    // !test
    // let count = 0;
    // setInterval(() => {
    //   count++;
    //   if (count > 10) {
    //     return;
    //   }
    //   const mock = { "alarmLabel": "test", "alarmLevel": 3, "alarmStatus": "ALARM", "alarmTime": 1707015047010, "alarmType": "storm", "alarmValue": "399", "code": "6ddc8294f0a9477e899670829dd808ef", "createdBy": "", "createdTime": 1707015047612, "detectorExpression": "{\"alarmLevel\":3,\"collectorInPkt\":1500,\"collectorInPktEnable\":true,\"collectorInPktWeight\":0,\"connectedEnable\":true,\"connectedWeight\":1,\"cpu\":85,\"cpuEnable\":true,\"cpuWeight\":1,\"enable\":true,\"id\":4,\"inDiscard\":1000,\"inDiscardEnable\":true,\"inDiscardWeight\":1,\"inPkt\":1500,\"inPktEnable\":true,\"inPktWeight\":1,\"interval\":5,\"label\":\"test\",\"name\":\"\",\"outDiscard\":1000,\"outDiscardEnable\":true,\"outDiscardWeight\":1,\"outPkt\":1500,\"outPktEnable\":true,\"outPktWeight\":1,\"stormRate\":30}", "detectorId": 4, "detectorLabel": "test", "id": 6496, "updatedBy": "", "updatedTime": 1707015047612 };
    //   mock.alarmTime = new Date().getTime();
    //   mock.alarmLevel = Math.ceil(Math.random() * 5);
    //   let data = {
    //     "storm_alarm_notice": JSON.stringify(mock),
    //   }

    //   this.listenStormNotice(data);
    // }, 3000)
    // !test end

    this.checkIfAudioOpen();
    this.addScrollListener();
    this.checkBrowser();
    // window.addEventListener("message", (e) => {
    //   const origin = 'http://192.168.7.25:8000'
    //   window.top.location.replace(origin + '/#/home/iframealarm');
    // })
  },
  methods: {
    initLeftMenu() {
      const topRouteName = this.$route?.meta?.routeNames?.[0]
      if (topRouteName) {
        this.currentTopNav = topRouteName
        for (const item of this.categories.values()) {
          if (item.name === topRouteName) {
            this.childrenMenus[item.name] = item;
            this.$store.state.menus.childrenMenus = item;
            this.currentItems.splice(0, this.currentItems.length);
            for (let c of item.children) {
              this.currentItems.push(c);
            }
            break
          }
        }
      }
      if (this.categories.length === 0) {
        this.$errorTip("没有菜单，联系管理员请重新登录");
        this.$router.replace({path: "/blank"})
      }
    },
    initLeftMenuSwitch() {
      const { isHideLeftMenu } = getObject(this.$route.meta);
      store.commit("menu/SET_LEFT_MENU_SWITCH", !isHideLeftMenu);
    },
    initBubble() {
      // 认为不等于false就是true，即默认为true
      const { bubble } = getObject(this.$route.query);
      this.$store.dispatch("app/setBubble", bubble);
    },
    // 检查是否需要打开声音提示弹窗
    async checkIfAudioOpen() {
      // 是否打开过弹窗
      const ifShownDetectAudioDialog = getAudioDetectFlag();
      // 打开过弹窗就不用再次打开了
      if (ifShownDetectAudioDialog) return;

      // 请求桌面信息，获取是否打开声音弹窗的开关
      const { success, message, data } = await queryDeskChannel();

      if (!success) {
        return console.error(message);
      }

      // audioDialogCfg: 声音弹窗的配置项
      const {
        property: [audioDialogCfg],
      } = data;

      if (audioDialogCfg) {
        // ableToOpenAudioDialog: 是否配置能够打开声音弹窗
        const { value: ableToOpenAudioDialog } = audioDialogCfg;
        // 浏览器是否支持播放声音
        const { support: supportAutoplayAudio } = await checkAutoplaySupport();

        // 能够打开声音弹窗 & 不支持播放声音
        if (ableToOpenAudioDialog && !supportAutoplayAudio) {
          this.openDetectAudioDialog();
        }
      }
    },
    updateWidth() {
      let hiddenRight = document.querySelector('.hidden-right')
      // let switchDiv = document.querySelector('.switch-div')
      const _this = this
      // switchDiv.onmouseenter = function(e) {
      //   _this.switchIcon = _this.isUnfold? 'to-left-hover': 'to-right-hover'
      // }
      // switchDiv.onmouseleave = function(e) {
      //   _this.switchIcon = _this.isUnfold? 'to-left': 'to-right'
      // }
      if (!hiddenRight) {
        return;
      }
      hiddenRight.onmousedown = function (e) {
        let startX = e.clientX;
        document.onmousemove = function (e) {
          let endX = e.clientX;
          let moveLen = endX - startX;
          startX = endX;
          _this.lwidth += moveLen;
          if (_this.lwidth < 180) {
            _this.lwidth = 180
          }
        };
        document.onmouseup = function () {
          // 颜色恢复
          hiddenRight.style.background = "";
          document.onmousemove = null;
          document.onmouseup = null;
        };
        return false;
      };
    },
    closeLeft() {
      // this.isUnfold = !this.isUnfold
      const showLeftMenu = store.getters.showLeftMenu
      store.commit("menu/SET_SHOW_LEFT_MENU", !showLeftMenu)
      // this.switchIcon = this.isUnfold? 'to-left': 'to-right'
      // if (!this.isUnfold) {
      //   this.beforeLastCloseWidth = this.lwidth
      //   this.lwidth = 0
      // } else {
      //   this.lwidth = this.beforeLastCloseWidth
      // }
    },
    setLeftMenu(item, index) {
      this.currentTopNav = item.name
      this.childrenMenus[item.name] = item;
      this.$store.state.menus.childrenMenus = item;
      this.currentItems.splice(0, this.currentItems.length);
      for (let c of item.children) {
        this.currentItems.push(c);
      }

      const isLeaf = item.children == null || item.children.length === 0;
      const isFirstLevel = item.level === 1;
      const isFirstLevelLeaf = isLeaf && isFirstLevel;

      store.commit("menu/SET_LEFT_MENU_SWITCH", !isFirstLevelLeaf);

      if (isFirstLevelLeaf) {
        return this.$toPage({
          name: item.name
        });
      } else {
        this.getSecendMenus(item);
      }
    },
    // 默认选中二级菜单
    getSecendMenus(item) {
      if (!item.children[0].children || item.children[0].children.length === 0) {
        let index = 0;
        let goWhere = item.children[index].name;

        while (ignoreMenu.includes(goWhere)) {
          goWhere = item.children[++index].name;
        };
        return this.$toPage({
          name: goWhere
        });
      } else {
        return this.getSecendMenus(item.children[0])
      }
    },
    changeMenuItem(menuItem) {
      this.menuItem = menuItem
    },
    reloadCache(messages) {
      if (messages && Object.keys(messages).includes(this.accountRoleChangeTopic)) {
        this.accountChangeVisible = true
      }
      if (messages && Object.keys(messages).includes(this.sessionDeleteTopic)) {
        console.log('views/frame/index.js reloadCache');
        this.toLogout()
      }
    },
    tokenExpired() {
      this.tokenExpiredVisible = true;
    },
    async logoutOnTokenExpired() {
      this.tokenExpiredVisible = false;
      await this.$store.dispatch('user/clearOnLogout')
      const loginMode = this.$$hiteConfig.global.config.loginMode
      const loginUrl = this.$$hiteConfig.global.config.loginUrl
      const loginSwitch = sessionStorage.getItem('loginSwitch')
      if (loginMode === 'outer' && (!loginSwitch || loginSwitch != 'inner')) {
        // login入口
        window.location.replace(loginUrl)
      } else {
        // login入口
        toLoginPage();
      }
    },
    async toLogout() {
      this.accountChangeVisible = false;
      await this.$store.dispatch('user/userLogout')
      const loginMode = this.$$hiteConfig.global.config.loginMode
      const loginUrl = this.$$hiteConfig.global.config.loginUrl
      const loginSwitch = sessionStorage.getItem('loginSwitch')
      if (loginMode === 'outer' && (!loginSwitch || loginSwitch != 'inner')) {
        // login入口
        window.location.replace(loginUrl)
      } else {
        // login入口
        toLoginPage();
      }
    },
    registerTheme() {
      echarts.registerTheme('hiteTheme', {
        color: this.$$colors,
        "line": {
          animation: false,
          "symbolSize": 0,
          "smooth": false,
          label: {
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
          },
          labelLayout: {
            hideOverlap: true
          },
          emphasis: {
            focus: 'series'
          },
        },
        "bar": {
          barMaxWidth: 100,
          label: {
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
            align: 'center',
            position: 'top'
          },
          labelLayout: {
            hideOverlap: true
          },
        },
        "pie": {
          emphasis: {
            itemStyle: {
              // shadowBlur: 10,
              // shadowOffsetX: 0,
              // shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          },
          label: {
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
            position: 'outside'
          },
          labelLayout: {
            hideOverlap: true
          },
        },
        "categoryAxis": {
          "axisLine": {
            "show": true,
            "lineStyle": {
              "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
            }
          },
          "axisLabel": {
            "show": true,
            "hideOverlap": true,
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
          },
          "splitLine": {
            "show": false,
            "lineStyle": {
              "color": [
                this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
              ]
            }
          },
        },
        "valueAxis": {
          alignTicks: true,
          "axisLabel": {
            "show": true,
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
          },
          "splitLine": {
            "show": true,
            lineStyle: {
              type: 'dashed',
              color: [
                this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
              ],
            }
          },
          "axisTick": {
            "show": true,
            "lineStyle": {
              "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
            }
          },
        },
        "timeAxis": {
          "axisLine": {
            "show": true,
            "lineStyle": {
              "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
            }
          },
          "axisTick": {
            "show": true,
            "lineStyle": {
              "color": this.$$theme == 'dark' ? "#555B67" : "#DEDEDE"
            }
          },
          "axisLabel": {
            "show": true,
            "hideOverlap": true,
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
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
          top: 2,
          subtextStyle: {
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
          },
        },
        "legend": {
          type: 'scroll',
          icon: 'circle',
          itemStyle: {
            borderWidth: 0
          },
          padding: [2, 50],
          top: 9,
          pageTextStyle: {
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626",
          },
          textStyle: {
            color: this.$$theme == 'dark' ? "#FFFFFF" : "#262626"
          }
        },
        "tooltip": {
          trigger: 'item',
          appendToBody: true,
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
    },

    listenStormNotice(val) {
      if (val.storm_alarm_notice) {
        try {
          this.alarmInfo = JSON.parse(val.storm_alarm_notice);
        } catch (error) {
          console.error("🚀 ~ listenStormNotice ~ error:", error)

        }
      }
    },

    handleLicenseInvalid() {
      this.toLogout();
    },
    refreshOrgTree() {
      this.$store.dispatch("organization/queryOrganizationTree");
    },
    openDetectAudioDialog() {
      return new Promise((resolve, reject) => {
        setAudioDetectFlag();
        this.detectAudioDialogData.visible = true;
        this.detectAudioDialogData.resolve = resolve;
        this.detectAudioDialogData.reject = reject;
      });
    },
    closeDetectAudioDialog() {
      const { resolve } = this.detectAudioDialogData;
      this.detectAudioDialogData.visible = false;
      this.detectAudioDialogData.resolve = null;
      this.detectAudioDialogData.reject = null;

      typeof resolve === "function" && resolve();
    },
    toKbPage() {
      this.closeDetectAudioDialog();

      // to new tab
      // const { href } = this.$router.resolve({
      //   path: "/kb/kbManagement"
      // });
      // window.open(href, '_blank');

      // this.$toPage({ path: "/kb/kbManagement" })

      // start macro task to waiting for first layout
      this.$toPage({
        name: "kbSearchDetail",
        params: {
          id: 1,
        },
      });
    },
    measureSystemLogoWidth(systemLogo) {
      let image = new Image();
      image.onload = () => {
        const w = image.width
        const h = image.height
        this.systemLogoWidth = w / h * 39
      };
      image.src = $getUrlByCode(systemLogo);
    },
    scrollHandler(event) {
      const container = this.$refs.headerMenu;
      if (event.deltaY !== 0) {
        container.scrollLeft += event.deltaY;
        event.preventDefault(); // Prevent the default vertical scroll
      }
    },
    addScrollListener() {
      const container = this.$refs.headerMenu;
      if (container) {
        container.addEventListener("wheel", this.scrollHandler);
      }
    },
    removeScrollListener() {
      const container = this.$refs.headerMenu;
      if (container) {
        container.removeEventListener("wheel", this.scrollHandler);
      }
    },
    checkBrowser() {
      const sayswho = (function () {
        var ua = navigator.userAgent;
        var tem;
        var M = ua.match(/(opera|chrome|safari|firefox|msie|trident(?=\/))\/?\s*(\d+)/i) || [];
        if (/trident/i.test(M[1])) {
          tem = /\brv[ :]+(\d+)/g.exec(ua) || [];
          return 'IE ' + (tem[1] || '');
        }
        if (M[1] === 'Chrome') {
          tem = ua.match(/\b(OPR|Edge)\/(\d+)/);
          if (tem != null) return tem.slice(1).join(' ').replace('OPR', 'Opera');
        }
        M = M[2] ? [M[1], M[2]] : [navigator.appName, navigator.appVersion, '-?'];
        if ((tem = ua.match(/version\/(\d+)/i)) != null) M.splice(1, 1, tem[1]);
        return M.join(' ');
      })();
      const [browser, version] = sayswho.split(' ');
      if (browser === 'Chrome' && Number(version) < 100) {
        this.$warn("浏览器版本过低会导致部分功能无法实现！请重新安装");
      }
    },
    refreshMenu(val) {
      if (val.menu && val.menu.length > 0 && !this.menuChange) {
        this.menuChange = true;
        this.$message({
          message: `检测到菜单变化, 请刷新浏览器页面查看`,
          type: 'warning',
          duration: 3000,
          onClose: () => {
            this.menuChange = false;
          }
        });
        // this.$hiteConfirm('检测到菜单变化，是否刷新？', "提示", {
        //   cancelButtonClass: "el-button--mini",
        //   confirmButtonClass: "el-button--mini",
        //   cancelButtonText: "取消",
        //   confirmButtonText: "确定",
        //   type: "warning",
        // }).then(() => {
        //   this.menuChange = false;
        //   window.location.reload()
        // }).catch((err) => {
        //   this.menuChange = false;
        // });
      }
    }
  },
  beforeCreate() {
    let menu = { data: JSON.parse(localStorage.getItem("menu")), childrenMenus: {} }
    this.$store.state.menus = menu;
    menu.data.map((res) => {
      this.$store.state.menus.childrenMenus[res.name] = res;
    });
  },
  beforeDestroy() {
    this.removeScrollListener()
  }
};
