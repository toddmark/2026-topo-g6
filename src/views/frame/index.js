import { Userbar, LeftMenu, AppMain, TagsView } from "./components";
import ResizeMixin from "./mixin/ResizeHandler";
import Breadcrumb from "@/components/element-admin/Breadcrumb";
import { array } from "jszip/lib/support";

const homePageMenu = {
  name: 'homepage',
  component: () => import('@/app/home/index.vue')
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
      includeViews: []
    }
  },
  mixins: [ResizeMixin],
  computed: {
    // categories()返回store里存的全局menu相关数据
    categories() {
      const routeInfo = JSON.parse(localStorage.getItem('route_info'))
      return routeInfo;
    }
  },
  watch: {
  },
  mounted() {
  },
  methods: {
    // 获取子路由函数
    setLeftMenu(menu, index) {
      if (menu.children !== []) {
        this.currentItems.splice(0, this.currentItems.length)
        let arrchildren = menu.children
        for (let j = 0; j < arrchildren.length; j++)
        this.currentItems.push({ "name": arrchildren[j].name, url: arrchildren[j].url, title: arrchildren[j].title, meta: {title: arrchildren[j].title, noCache: false, navs: arrchildren[j].meta.navs},"icon": arrchildren[j].icon, "title": arrchildren[j].title,"children": arrchildren[j].children })
      }
      // this.$refs.leftmenu.resetCurrent()
    },
    monitorChange(menuItem) {
      menuItem.component = resolve => require([`@/app/${menuItem.url}`], resolve)
      this.menuItem = menuItem
      
      if (!this.tabData[menuItem.name]) {
        this.$set(this.tabData, menuItem.name, menuItem)
        this.includeViews.push(menuItem.name)
        this.$store.dispatch('tagsView/addView', menuItem)
      }
    },
    changeMenuItem(menuItem) {
      this.menuItem = menuItem
    },
    closeMenuItem(menuItem) {
      if (this.tabData[menuItem.name]) {
        this.$delete(this.tabData, menuItem.name)
        this.includeViews.splice(this.includeViews.indexOf(menuItem.name), 1)
        this.$store.dispatch('tagsView/delView', menuItem).then(res => {
          this.menuItem = res.visitedViews && res.visitedViews.length > 0? res.visitedViews[0]: homePageMenu
        })
      }
    }
  },
  // 这里将localStorage里的数据存入this.$store.state.menu.data
  beforeCreate() {
    let menu = { data: JSON.parse(localStorage.getItem("menu")), childrenMenus: {}}
    this.$store.state.menu = menu;
    menu.data.map((res) => {
      this.$store.state.menu.childrenMenus[res.name] = res;
    });
  },
};