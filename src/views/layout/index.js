import errorPage from "/src/views/error-page/404.vue";
import { mapGetters } from "vuex";
import { Headbar, Navbar, Sidebar, AppMain, TagsView } from "./components";
1;
import ResizeMixin from "./mixin/ResizeHandler";
import Breadcrumb from "@/components/element-admin/Breadcrumb";
import Hamburger from "@/components/element-admin/Hamburger";

export default {
  name: "Layout",
  components: {
    Headbar,
    Navbar,
    Sidebar,
    AppMain,
    TagsView,
    Breadcrumb,
    Hamburger,
    errorPage,
  },
  data() {
    return {
      showPage: true,
      fullSreenLayout: false,
      homePage: "",
      levelOne: false,
      active: "",
      secondCategories: [],
      tabIndex: 0,
      childrenMenus: {},
      moreCate: "",
      widths: [],
      allWidth: 0,
      contentWidth: 0,
      showRightMenu: false,
      isInit: true,
    };
  },
  mixins: [ResizeMixin],
  computed: {
    profile() {
      return this.$store.state.user.profile || {};
    },
    mainErrorPage() {
      // 只有一个‘/’ 且没有url
      return (
        !this.$route.path.replace("/", "").includes("/") &&
        this.$route.meta.myUrl === "no"
      );
    },
    childErrorPage() {
      // 不止一个‘/’ 且没有url
      return (
        this.$route.path.replace("/", "").includes("/") &&
        this.$route.meta.myUrl === "no"
      );
    },
    isOutUrl() {
      // 如果没有子路由 并且路由的url有值 那么顶部菜单是连外部链接
      return this.$route.meta.url && this.$route.path.match(/\//g).length === 1;
    },
    categories() {
      // return [{ name: "home", label: "首页", icon:"home"}];
      return JSON.parse(localStorage.getItem("menu"));
    },
    secMenu() {
      // return this.$store.state.menus.childrenMenus || {};
      return { name: "adfad", label: "fdsafdasf" };
    },
    sidebar() {
      return this.$store.state.app.sidebar;
    },
    classObj() {
      return {
        hideSidebar: !this.sidebar.opened,
        openSidebar: this.sidebar.opened,
        withoutAnimation: this.sidebar.withoutAnimation,
      };
    },
    ...mapGetters(["sidebar", "username", "avatar"]),
  },
  watch: {
    categories: {
      handler(v) {
        if (v && v.length) {
          this.$nextTick(() => {
            this.changeHeader();
          });
        }
      },
      immediate: true,
    },
  },
  mounted() {
    let isFullscreen =
      document.fullscreenElement ||
      document.mozFullScreenElement ||
      document.webkitFullscreenElement ||
      document.fullScreen ||
      document.mozFullScreen ||
      document.webkitIsFullScreen ||
      document.msRequestFullscreen;
    isFullscreen = !!isFullscreen;
    let that = this;
    document.addEventListener("fullscreenchange", () => {
      this.fullSreenLayout = !this.fullSreenLayout;
    });
    document.addEventListener("mozfullscreenchange", () => {
      this.fullSreenLayout = !this.fullSreenLayout;
    });
    document.addEventListener("webkitfullscreenchange", () => {
      this.fullSreenLayout = !this.fullSreenLayout;
    });
    document.addEventListener("MSFullscreenChange", () => {
      this.fullSreenLayout = !this.fullSreenLayout;
    });
    window.addEventListener("resize", () => {
      this.changeHeader();
    });
  },
  methods: {
    closeUl() {
      this.showRightMenu = false;
    },
    changeHeader() {
      if (this.categories && this.categories.length) {
        this.widths = [];
        this.allWidth = 0;
        if (this.isInit) {
          setTimeout(() => {
            const headers = document.getElementById("header-content");
            const items = headers.getElementsByClassName("topMenusItemC");
            this.contentWidth = headers.offsetWidth;
            for (var i = 0; i < items.length; i++) {
              this.allWidth += items[i].offsetWidth;
              this.widths.push(this.allWidth);
            }
            this.isInit = false;
          }, 500);
        } else {
          const headers = document.getElementById("header-content");
          const items = headers.getElementsByClassName("topMenusItemC");
          this.contentWidth = headers.offsetWidth;
          for (var i = 0; i < items.length; i++) {
            this.allWidth += items[i].offsetWidth;
            this.widths.push(this.allWidth);
          }
        }
      }
    },
    imgUrl(v) {
      document.querySelector('link[rel="icon"]').href = v;
    },

    toggleSideBar() {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        this.$store.commit("setDashboardfold", !this.sidebar.opened);
      }, 150);
      this.$store.dispatch("toggleSideBar");
    },
    handleClickOutside() {
      this.$store.dispatch("closeSideBar", {
        withoutAnimation: false,
      });
    },

    // 获取路由
    async initMenus() {
      // let menuRes = await categoryApi.queryMenu(true);
      // this.$store.commit('SET_MENUS',menuRes.data);
      this.$store.state.menus = { menus: [], childrenMenus: [] };
      this.$store.state.menus.menus = JSON.parse(localStorage.getItem("menu"));
      this.$store.state.menus.menus.map((res) => {
        this.childrenMenus[res.name] = res;
      });

      this.firstChild(this.$store.state.menus.menus);
      this.$store.dispatch("menus/GetMenus", this.childrenMenus);
      if (this.$route.path === this.homePage) {
        localStorage.removeItem("lastView");
        localStorage.removeItem("activeIndex");
      }
      if (this.$store.state.user.tenant === "nbzwy") {
        // if (!localStorage.getItem("activeIndex") || !localStorage.getItem("lastView") || localStorage.getItem("lastView").indexOf("itsm/resourceRequest") !== -1) {
        if (
          !localStorage.getItem("activeIndex") ||
          !localStorage.getItem("lastView")
        ) {
          // this.$store.state.menus.topTabName = "dataService";
        } else {
          this.$store.state.menus.topTabName =
            localStorage.getItem("activeIndex");
        }
      } else {
        this.$store.state.menus.topTabName =
          localStorage.getItem("activeIndex");
      }
      if (this.$store.state.menus.menus.length > 0) {
        this.$store.state.menus.childrenMenus =
          this.childrenMenus[this.$store.state.menus.topTabName] ||
          this.$store.state.menus.menus[0];
        if (!this.childrenMenus[this.$store.state.menus.topTabName]) {
          this.$store.state.menus.childrenMenus =
            this.$store.state.menus.menus[0];
          this.getSecendMenus(this.$store.state.menus.menus[0]);
        }
      }
    },

    firstChild(routes) {
      this.homePage += "/" + routes[0].name;
      if (routes[0].children && routes[0].children.length) {
        this.firstChild(routes[0].children);
      }
    },

    // 获取子路由
    getChildrenMenus(childMenus, index) {
      this.secondCategories = [];
      this.childrenMenus[childMenus.name] = childMenus;
      localStorage.setItem("activeIndex", childMenus.name);
      this.$store.state.menus.topTabName = childMenus.name;
      this.$store.state.menus.childrenMenus = childMenus;
      this.showRightMenu = false;
      this.getSecendMenus(childMenus);
    },

    // 默认选中二级菜单
    getSecendMenus(childMenus) {
      if (!childMenus.children || !childMenus.children.length) {
        this.$toPage({
          path: `/${childMenus.name}`,
          query: { _refresh: "false" },
        });
        return;
      }
      if (
        !childMenus.children[0] &&
        childMenus.type === "outUrl" &&
        childMenus.url
      ) {
        this.$toPage({
          path: `/${childMenus.name}`,
          query: { _refresh: "false" },
        });
        return;
      }

      if (!childMenus.children[0] && !childMenus.url) {
        this.$toPage({
          path: `/${childMenus.name}`,
          query: { _refresh: "false" },
        });
        return;
      }

      if (
        childMenus.children[0].children &&
        childMenus.children[0].children.length
      ) {
        if (
          childMenus.children[0].children[0].children &&
          childMenus.children[0].children[0].children.length
        ) {
          this.secondCategories.push(childMenus.children[0].name);
          this.secondCategories.push(childMenus.children[0].children[0].name);
          this.secondCategories.push(
            childMenus.children[0].children[0].children[0].name
          );
        } else {
          this.secondCategories.push(childMenus.children[0].name);
          this.secondCategories.push(childMenus.children[0].children[0].name);
        }
      } else {
        this.secondCategories.push(childMenus.children[0].name);
      }

      let moreCate = this.secondCategories.join("/");
      if (
        this.childrenMenus[this.$store.state.menus.topTabName] &&
        this.childrenMenus[this.$store.state.menus.topTabName].name
      ) {
        this.$toPage({
          path: `/${
            this.childrenMenus[this.$store.state.menus.topTabName].name
          }/${moreCate}`,
          query: { _refresh: "false" },
        });
      }
    },
    fullScreen() {
      let elem = document.getElementById("fullScreen");
      //某个元素有请求
      let requestMethod =
        elem.requestFullScreen ||
        elem.webkitRequestFullScreen || //谷歌
        elem.mozRequestFullScreen || //火狐
        elem.msRequestFullscreen; //IE11
      if (requestMethod) {
        requestMethod.call(elem); //执行这个请求的方法
      } else if (typeof window.ActiveXObject !== "undefined") {
        //window.ActiveXObject判断是否支持ActiveX控件
        //模拟按下键盘的F11，使浏览器全屏
        let wscript = new ActiveXObject("WScript.Shell"); //创建ActiveX
        if (wscript !== null) {
          //创建成功
          wscript.SendKeys("{F11}"); //触发f11
        }
      }
    },
  },
  created() {
    this.$nextTick(() => {
      this.initMenus();
    });
  },
};