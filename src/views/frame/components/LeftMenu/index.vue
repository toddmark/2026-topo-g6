<template>
    <el-menu class="left_menu flex-col" background-color="rgba(12, 21, 46, 1)" @open="handleOpen" @close="handleClose"
      :collapse="false">
      <menu-item v-for="(item, index) in categories" :key="index" :item="item">
      </menu-item>
    </el-menu>
</template>

<script>
import { mapGetters } from "vuex";
import MenuItem from "./MenuItem";
import variables from "@/styles/variables.scss";

export default {
  components: { MenuItem },
  computed: {
    ...mapGetters(["permission_routes"]),
    activeMenu() {
      const route = this.$route;
      const { meta, path } = route;
      // if set path, the sidebar will highlight the path you set
      if (meta.activeMenu) {
        return meta.activeMenu;
      }
      return path;
    },
    variables() {
      return variables;
    },
    // isCollapse() {
    //   return !this.sidebar.opened;
    // },
    categories() {
      return [{ "name": "", "icon": "menu-dashboard", "title": "仪表盘" },
      { "name": "", "icon": "menu-performance", "title": "性能管理" },
      { "name": "", "icon": "", "title": "告警管理" },
      { "name": "", "icon": "", "title": "实时告警" },
      { "name": "", "icon": "", "title": "历史告警" },
      { "name": "", "icon": "", "title": "Trap信息" },
      { "name": "", "icon": "", "title": "Syslog信息" },
      { "name": "", "icon": "", "title": "日志信息" },
      { "name": "", "icon": "", "title": "MIB库" },
      { "name": "", "icon": "", "title": "监控设置", children: [{ "name": "", "icon": "", "title": "指标管理" }] }];
      // if (this.$store.state.menus.childrenMenus && this.$store.state.menus.childrenMenus.children && this.$store.state.menus.childrenMenus.children.length === 1 && this.$store.state.menus.childrenMenus.children[0].description === '无子菜单') {
      //   return []
      // }
      // return this.$store.state.menus.childrenMenus && this.$store.state.menus.childrenMenus.children || [];
    },
  },
  created() { },
  methods: {
    onSelect(v) { },
    handleOpen(val) {
      this.$router.push(val);
    },
    handleClose(val) {
      this.$router.push(val);
    },
  },
};
</script>
<style lang="scss">
@import "@/styles/left-menu.scss";
</style>