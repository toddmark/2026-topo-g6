import errorPage from "/src/views/error-page/404.vue";
import { Userbar, LeftMenu, AppMain, TagsView } from "./components";
import ResizeMixin from "./mixin/ResizeHandler";
import Breadcrumb from "@/components/element-admin/Breadcrumb";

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
      homePage: "",
      secondCategories: [],
      childrenMenus: {},
    };
  },
  mixins: [ResizeMixin],
  computed: {
    categories() {
      return this.$store.state.menu.data;
    },
  },
  watch: {
  },
  mounted() {
  },
  methods: {
    // 获取子路由
    setLeftMenu(childMenus, index) {
    },
  },
  beforeCreate() {
    let menu = {data: JSON.parse(localStorage.getItem("menu")), childrenMenus: {}};
    this.$store.state.menu = menu;
    menu.data.map((res) => {
      this.$store.state.menu.childrenMenus[res.name] = res;
    });
  },
};