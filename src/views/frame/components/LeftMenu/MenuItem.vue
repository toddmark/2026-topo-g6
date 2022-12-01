<template>
  <div>
    <el-menu-item v-if="item.children == null || item.children.length == 0">
      <svg-icon class="menu-text" :icon-class="item.icon" />
      <span class="menu-text">{{ item.title }}</span>
    </el-menu-item>
    <el-submenu v-else>
      <template slot="title">
        <svg-icon class="menu-text" :icon-class="item.icon" />
        <span class="menu-text">{{ item.title }}</span>
      </template>
      <template v-for="(child, index) in item.children">
        <menu-item :index="index" :key="index" :item="child"></menu-item>
      </template>
    </el-submenu>
  </div>
</template>

<script>
import AppLink from './Link'

export default {
  name: 'MenuItem',
  components: { AppLink },
  props: {
    item: {
      type: Object,
      required: true
    },
  },
  data() {
    return {};
  },
  methods: {
  }
}
</script>
