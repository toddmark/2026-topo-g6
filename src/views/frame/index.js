import { Userbar, LeftMenu, AppMain, TagsView } from "./components";
import ResizeMixin from "./mixin/ResizeHandler";
import Breadcrumb from "@/components/element-admin/Breadcrumb";
import { array } from "jszip/lib/support";

const homePageMenu = {
  name: 'homepage',
  component: () => import('@/app/home/index.vue'),
  title: '首页',
  alwaysShow: true,
  meta: { title: '首页', noCache: false, url: 'home/index.vue', navs: ['首页'] },
  children: []
}
// cwt12.5修改
export default {
  name: "frame",
  components: {
    Userbar,
    LeftMenu,
    AppMain,
    TagsView,
    Breadcrumb
  },
  data() {
    return {
      homePage: "",
      currentItems: [],
      childrenMenus: {},
      menuItem: homePageMenu,
      tabData: {},
      includeViews: [],
      lwidth: 240,
      isUnfold: true,
      beforeLastCloseWidth: -1
    }
  },
  mixins: [ResizeMixin],
  computed: {
    // categories()返回store里存的全局menu相关数据
    categories() {
      const routeInfo = JSON.parse(localStorage.getItem('menu'))
      return routeInfo;
    },
    secMenu() {
      return this.$store.state.menus.childrenMenus || {};
    },
  },
  watch: {
  },
  mounted() {
    this.updateWidth()
  },
  methods: {
    updateWidth() {
      let resize = document.querySelector('.divider');
      const _this = this
      resize.onmousedown = function (e) {
        // resize.style.background = "#818181";
        let startX = e.clientX;
        // resize.left = resize.offsetLeft;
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
          resize.style.background = "";
          document.onmousemove = null;
          document.onmouseup = null;
        };
        return false;
      };
    },
    closeLeft() {
      this.isUnfold = !this.isUnfold
      if (!this.isUnfold) {
        this.beforeLastCloseWidth = this.lwidth
        this.lwidth = 16
      } else {
        this.lwidth = this.beforeLastCloseWidth
      }
    },
    // 获取子路由函数
    // setLeftMenu(menu, index) {
    //   if (menu.children !== []) {
    //     this.currentItems.splice(0, this.currentItems.length)
    //     let arrchildren = menu.children;
    //     for (let j = 0; j < arrchildren.length; j++)
    //     this.currentItems.push({ "name": arrchildren[j].name, url: arrchildren[j].url, 
    //       title: arrchildren[j].title, meta: {title: arrchildren[j].title, noCache: false, navs: arrchildren[j].meta.navs},
    //       icon: arrchildren[j].icon, "title": arrchildren[j].title,"children": arrchildren[j].children })
    //   }
    //   this.$refs.leftmenu.resetCurrent()
    // },
    setLeftMenu(item, index) {
      this.secondCategories = [];
      this.childrenMenus[item.name] = item;
      this.$store.state.menus.childrenMenus = item;
      debugger;
      this.currentItems.splice(0, this.currentItems.length);
      for(let c of item.children){
        this.currentItems.push(c);
      }
      this.getSecendMenus(item);
      this.$refs.leftmenu.resetCurrent();
    },
    // 默认选中二级菜单
    getSecendMenus(item) {
      if (!item.children || !item.children.length) {
        this.$toPage({
          // path: `/${item.name}`
          name: item.name
        });
        return
      }
    },
    // monitorChange(menuItem) {
    //   menuItem.component = resolve => require([`@/app/${menuItem.url}`], resolve)
    //   this.menuItem = menuItem

    //   if (!this.tabData[menuItem.name]) {
    //     this.$set(this.tabData, menuItem.name, menuItem)
    //     this.includeViews.push(menuItem.name)
    //     this.$store.dispatch('tagsView/addView', menuItem)
    //   }
    // },
    changeMenuItem(menuItem) {
      this.menuItem = menuItem
    },
    closeMenuItem(menuItem) {
      if (this.tabData[menuItem.name]) {
        this.$delete(this.tabData, menuItem.name)
        this.includeViews.splice(this.includeViews.indexOf(menuItem.name), 1)
        this.$store.dispatch('tagsView/delView', menuItem).then(res => {
          this.menuItem = res.visitedViews && res.visitedViews.length > 0 ? res.visitedViews[0] : homePageMenu
        })
      }
    },
    closeOthers(activeMenu) {
      this.tabData = { [activeMenu.name]: activeMenu }
      this.includeViews.splice(0)
      this.includeViews.push(activeMenu.name)
      this.$store.dispatch('tagsView/delOthersViews', activeMenu).then(res => {
        this.menuItem = activeMenu
      })
    },
    refreshMenuItem(menuItem) {
      if (this.tabData[menuItem.name]) {
        const index = this.includeViews.indexOf(menuItem.name)
        this.includeViews.splice(index, 1)
        if (this.menuItem.name === menuItem.name) { //刷新当前页
          this.menuItem = homePageMenu
        }
        this.$nextTick(() => {
          this.includeViews.splice(index, 0, menuItem.name)
          if (this.menuItem.name === menuItem.name) {
            this.menuItem = menuItem
          }
        })
      }
    },
    fullscreenMenuItem(menuItem) {
      this.requestFullScreen(document.querySelector('.app-main'))
    },
    /* 进入全屏 */
    requestFullScreen(element = document.documentElement) {
      if (element.requestFullscreen) {
        element.requestFullscreen()
      } else if (element.mozRequestFullScreen) {
        element.mozRequestFullScreen()
      } else if (element.webkitRequestFullscreen) {
        element.webkitRequestFullscreen()
      } else if (element.msRequestFullscreen) {
        element.msRequestFullscreen()
      }
    },
    /* 退出全屏 */
    exitFullscreen() {
      if (document.exitFullscreen) {
        document.exitFullscreen()
      } else if (document.mozCancelFullScreen) {
        document.mozCancelFullScreen()
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen()
      }
    },
  },
  // 这里将localStorage里的数据存入this.$store.state.menus
  beforeCreate() {
    let menu = { data: JSON.parse(localStorage.getItem("menu")), childrenMenus: {} }
    this.$store.state.menus = menu;
    menu.data.map((res) => {
      this.$store.state.menus.childrenMenus[res.name] = res;
    });
  },
};