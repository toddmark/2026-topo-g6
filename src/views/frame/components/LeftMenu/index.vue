<template>
  <el-menu
    class="left_menu flex-col"
    background-color="rgba(12, 21, 46, 1)"
    @open="handleOpen"
    @close="handleClose"
    :collapse="false"
  >
    <!--categories会传值带MenuItem里面去  -->
    <template v-for="(item, index) in categories">
      <menu-item v-show="!item.name.startsWith('blank_')" :key="index" :item="item" @listenClick="listenClick">
      </menu-item>
    </template>

  </el-menu>
</template>

<script>
import { mapGetters } from "vuex";
import MenuItem from "./MenuItem";
import variables from "@/styles/variables.scss";

export default {
  // cwt12.5修改点击事件后，子组件接收属性，categories遍历显示
  props: {
    categories: {
      type: Array,
      default: "",
    }
  },
  data() {
    return {};
  },
  components: { MenuItem },
  created() {},
  methods: {
    onSelect(v) {},
    handleOpen(val) {
      this.$router.push(val);
    },
    handleClose(val) {
      this.$router.push(val);
    },
    resetCurrent() {
      //对于暂时只有一级菜单的
      if (this.categories.length == 0)
        return this.$router.push({ name: "home" });
      let res = this.getfirstchild(this.categories);
      return this.$router.push({ name: res.name });
    },
    // getfirstchild(val) {
    //   let current = val[0];
    //   if (val[0].children !== undefined && val[0].children !== []) {
    //     let next = this.getfirstchild(current.children);
    //     if (next != null) current = next;
    //   }
    //   return current;
    // },
    // val是个Array
    getfirstchild(val) {
      if (val[0].children !== undefined && val[0].children.length > 0)
        return this.getfirstchild(val[0].children);
      else
        return val[0];
    },
    listenClick(menuItem) {
      this.$emit("monitorChange", menuItem)
      // this.$router.push({ name: menuItem.children && menuItem.children.length > 0? menuItem.children[0].name : menuItem.name });
    }
  },
  watch: {},
  mounted() {},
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
  },
};
</script>
<style lang="scss">
@import "@/styles/left-menu.scss";
</style>