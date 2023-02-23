import { Userbar, LeftMenu, AppMain, TagsView } from "./components";
import ResizeMixin from "./mixin/ResizeHandler";
import Breadcrumb from "@/components/element-admin/Breadcrumb";

const homePageMenu = {
  name: 'pandect',
  component: () => import('@/app/home/index.vue'),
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
    Breadcrumb
  },
  data() {
    return {
      currentItems: [],
      currentTopNav: null,
      childrenMenus: {},
      menuItem: homePageMenu,
      tabData: {},
      includeViews: [],
      lwidth: 240,
      isUnfold: true, // 是否展开状态
      beforeLastCloseWidth: -1,
      switchIcon: 'to-left'
    }
  },
  mixins: [ResizeMixin],
  computed: {
    categories() {
      const routeInfo = JSON.parse(localStorage.getItem('menu'))
      return routeInfo;
    },
    secMenu() {
      return this.$store.state.menus.childrenMenus || {};
    },
  },
  watch: {
    switchIcon(v) {
      console.log('switchIcon v:', this.switchIcon);
    }
  },
  created() {
    // if(this.$route.meta && this.$route.meta.navs && this.$route.meta.navs.length > 0) {
    //   this.navs = this.$route.meta.navs
    // }
    this.initLeftMenu()
  },
  mounted() {
    this.updateWidth()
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
            for(let c of item.children){
              this.currentItems.push(c);
            }
            break
          }
        }
      }
    },
    updateWidth() {
      let hiddenRight = document.querySelector('.hidden-right')
      let switchDiv = document.querySelector('.switch-div')
      const _this = this
      switchDiv.onmouseenter = function(e) {
        _this.switchIcon = _this.isUnfold? 'to-left-hover': 'to-right-hover'
      }
      switchDiv.onmouseleave = function(e) {
        _this.switchIcon = _this.isUnfold? 'to-left': 'to-right'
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
      this.isUnfold = !this.isUnfold
      this.switchIcon = this.isUnfold? 'to-left': 'to-right'
      if (!this.isUnfold) {
        this.beforeLastCloseWidth = this.lwidth
        this.lwidth = 0
      } else {
        this.lwidth = this.beforeLastCloseWidth
      }
    },
    setLeftMenu(item, index) {
      this.currentTopNav = item.name
      // this.secondCategories = [];
      this.childrenMenus[item.name] = item;
      this.$store.state.menus.childrenMenus = item;
      this.currentItems.splice(0, this.currentItems.length);
      for(let c of item.children){
        this.currentItems.push(c);
      }
      item.children && item.children.length > 0 && this.getSecendMenus(item);
    },
    // 默认选中二级菜单
    getSecendMenus(item) {
      if (!item.children[0].children || item.children[0].children.length === 0) {
        return this.$toPage({
          name: item.children[0].name
        });
      } else {
        return this.getSecendMenus(item.children[0])
      }
    },
    changeMenuItem(menuItem) {
      this.menuItem = menuItem
    },
  },
  beforeCreate() {
    let menu = { data: JSON.parse(localStorage.getItem("menu")), childrenMenus: {} }
    this.$store.state.menus = menu;
    menu.data.map((res) => {
      this.$store.state.menus.childrenMenus[res.name] = res;
    });
  },
};