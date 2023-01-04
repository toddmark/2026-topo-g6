<template>

  <app-link v-if="item.children == null || item.children.length == 0" :to="resolvePath(item.name)" :key="item.name">
    <el-menu-item class="leaf-item" :index="item.name">
      <menu-item :icon="item.icon" :item="item" />
    </el-menu-item>
  </app-link>
  <!-- <el-menu-item v-if="!item.children || item.children.length == 0" :data-item="JSON.stringify(item)" :index="item.name" class="leaf-item">
    <svg-icon v-if="item.icon != null && item.icon != ''" class="menu-text" :icon-class="item.icon" />
    <span class="menu-text">{{ item.title }}</span>
  </el-menu-item> -->
  <el-submenu :index="item.name" v-else>
    <div slot="title">
      <svg-icon v-if="item.icon != null && item.icon != ''" class="menu-text" :icon-class="item.icon" />
      <span class="menu-text">{{ item.title }}</span>
    </div>
    <left-item v-for="(child, index) in item.children" :index="child.name" :key="index" :item="child" :base-path="resolvePath(item.name)"></left-item>
  </el-submenu>
</template>

<script>
import AppLink from './Link';
import MenuItem from './Item';
import path from "path";

export default {
  name: 'LeftItem',
  components: { AppLink, MenuItem },
  props: {
    item: {
      type: Object,
      required: true
    },
    basePath: {
      type: String
    }
  },
  data() {
    return {};
  },
  mounted() {
  },
  beforeDestroy() {
    // document.querySelectorAll('.leaf-item').forEach(dom => {
    //   dom.removeEventListener('click')
    // })
  },
  computed:{
    basePathNow(){
      var res = path.resolve(this.basePath, routePath);
      return res;
    }
  },
  methods: {
    resolvePath(routePath) {
      var res = path.resolve(this.basePath, routePath);
      return res;
    },
  }
}
</script>
