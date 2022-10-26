<template>
  <div :class="{ 'has-logo': showLogo }">
    <logo v-if="showLogo" :collapse="isCollapse" />
    <el-scrollbar wrap-class="scrollbar-wrapper">
      <el-menu
      style="height: 900px"
        :default-active="activeMenu"
        :collapse="isCollapse"
        :background-color="variables.menuBg"
        :text-color="variables.menuText"
        :unique-opened="false"
        :active-text-color="variables.menuActiveText"
        @select="onSelect"
        @open="handleOpen"
        @close="handleClose">
        <sidebar-item
          v-for="route in permission_routes"
          :key="route.path"
          :item="route"
          :base-path="route.path"
        />
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import Logo from "./Logo";
import SidebarItem from "./SidebarItem";
import variables from "@/styles/variables.scss";

export default {
  components: { SidebarItem, Logo },
  computed: {
    ...mapGetters(["permission_routes", "sidebar"]),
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
    showLogo() {
      return this.$store.state.settings.sidebarLogo
    },
    isCollapse() {
      return !this.sidebar.opened;
    },
    categories() {
      if (this.$store.state.menus.childrenMenus && this.$store.state.menus.childrenMenus.children && this.$store.state.menus.childrenMenus.children.length === 1 && this.$store.state.menus.childrenMenus.children[0].description === '无子菜单') {
        return []
      }
      return this.$store.state.menus.childrenMenus && this.$store.state.menus.childrenMenus.children || [];
    },
  },
  created() {},
  methods: {
    onSelect(v) {},
    handleOpen(val) {
      this.$router.push(val);
    },
    handleClose(val) {
      this.$router.push(val);
    },
  },
};
</script>
