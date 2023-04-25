<template>
  <div class="scrollbar-wrapper" style="height: 100%; overflow-y: auto;">
    <el-menu class="left_menu flex-col" :show-timeout="200"
      :default-active="activeName" :collapse="false" @select="onSelect" @open="handleOpen" @close="handleClose">
      <template v-for="item in items">
        <left-item :key="item.name" :base-path="basePath" :item="item" v-if="isShow" :level="2"/>
      </template>
    </el-menu>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import LeftItem from "./LeftItem";
import variables from "@/styles/variables.scss";

export default {
  components: { LeftItem },
  props: {
    items: {
      type: Array,
      default: "",
    }
  },
  data() {
    return {
      isShow: false,
      basePath: ""
    };
  },
  created() {
    this.init();
  },
  methods: {
    onSelect(v) {
    },
    handleOpen(val) {
    },
    handleClose(val) {
    },
    init(){
      this.isShow = false;
      this.$nextTick(() => {
        this.basePath = this.$store.state.menus.childrenMenus && this.$store.state.menus.childrenMenus.name || [];
        this.isShow = true;
        if (this.$route.meta.isLeaf) { // 是叶子节点
          this.$router.push({ name: this.$route.name, query: this.getOtherQuery(this.$route.query) })
        } else {
          let res = this.getfirstchild(this.items);
          this.$router.push({ name: res.name });
        }
      });
    },
    getOtherQuery(query) {
      return Object.keys(query).reduce((acc, cur) => {
        if (cur !== 'redirect') {
          acc[cur] = query[cur]
        }
        return acc
      }, {})
    },
    getfirstchild(val) {
      if (val[0].children !== undefined && val[0].children.length > 0)
        return this.getfirstchild(val[0].children);
      else
        return val[0];
    },
    listenClick(menuItem) {
      this.$router.push({ name: menuItem.children && menuItem.children.length > 0 ? menuItem.children[0].name : menuItem.name });
    }
  },
  watch: {
  },
  mounted() { },
  computed: {
    ...mapGetters(["permission_routes"]),
    activeMenu() {
      const route = this.$route;
      const { meta, path } = route;
      if (meta.activeMenu) {
        return meta.activeMenu;
      }
      return path;
    },
    variables() {
      return variables;
    },
    activeName() {
      return this.$route?.meta?.menuName? this.$route.meta.menuName: this.$route.name
    }
  },
};
</script>
<style lang="scss">
@import "@/styles/left-menu.scss";
</style>