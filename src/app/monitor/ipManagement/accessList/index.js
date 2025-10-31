/**
 * IP访问控制列表模块
 * 管理IP访问范围和白名单绑定
 */
import Access from "./components/accessTable/index.vue";
import Binding from "./components/bindingTable/index.vue";

export default {
  name: "AccessList",
  components: {
    Access,    // IP访问范围表格组件
    Binding,   // 白名单绑定表格组件
  },
  data() {
    return {
      selectedTab: "access",  // 当前选中的标签页，默认为访问范围
    };
  },
  methods: {},
};
