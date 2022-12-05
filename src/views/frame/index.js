import errorPage from "/src/views/error-page/404.vue";
import { Userbar, LeftMenu, AppMain, TagsView } from "./components";
import ResizeMixin from "./mixin/ResizeHandler";
import Breadcrumb from "@/components/element-admin/Breadcrumb";
import { array } from "jszip/lib/support";

// cwt12.5修改
export default {
  name: "frame",
  components: {
    Userbar,
    LeftMenu,
    AppMain,
    TagsView,
    Breadcrumb,
    errorPage,
  },
  data() {
    return {
      // currentItems: [],新加的
      // res新加的
      child: {},
      homePage: "",
      currentItems: [],
      childrenMenus: {},
    };
  },
  mixins: [ResizeMixin],
  computed: {
    // categories()返回store里存的全局menu相关数据
    categories() {
      return this.$store.state.menu.data;
    },
  },
  watch: {
  },
  mounted() {
  },
  methods: {
    // 获取子路由函数
    setLeftMenu(childMenus, index) {     
        if(childMenus.children!=[]){
          this.currentItems.splice(0,this.currentItems.length);
          let arrchildren = childMenus.children;
          for(let j = 0; j < arrchildren.length; j++)
            this.currentItems.push({"name": arrchildren[j].name, "icon": arrchildren[j].icon, "title": arrchildren[j].title }); 
        }
        this.child = JSON.parse(JSON.stringify(childMenus));        
        //let res = this.$refs.leftmenu.getfirstchild(childMenus);
        this.$refs.leftmenu.resetCurrent();         
    }
  },

  // 这里将localStorage里的数据存入this.$store.state.menu.data
  beforeCreate() {
    let menu = {data: JSON.parse(localStorage.getItem("menu")), childrenMenus: {}};
    this.$store.state.menu = menu;
    menu.data.map((res) => {
      this.$store.state.menu.childrenMenus[res.name] = res;
    });
  },
};