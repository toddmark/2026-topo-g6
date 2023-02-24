<template>
  <menu-item :icon="item.icon" :item="item" v-if="item.children == null || item.children.length == 0"/>
  <el-submenu :index="item.name" v-else>
    <div slot="title">
      <svg-icon v-if="item.icon != null && item.icon != ''" class="menu-text text-svg" :icon-class="item.icon" />
      <span class="menu-text text-title">{{ item.title }}</span>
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
    this.initLeafClick()
  },
  beforeDestroy() {
    document.querySelectorAll('.leaf-item').forEach(dom => {
      dom.removeEventListener('click', this.leafClickCallback(dom))
    })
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
    leafClickCallback(dom) {
      return () => {
        const dataItem = JSON.parse(dom.dataset['item'])
        this.$toPage({name: dataItem.name})
      }
    },
    initLeafClick() {
      const _this = this
      document.querySelectorAll('.leaf-item').forEach(dom => {
        dom.addEventListener('click', _this.leafClickCallback(dom))
      })
    },
  }
}
</script>
