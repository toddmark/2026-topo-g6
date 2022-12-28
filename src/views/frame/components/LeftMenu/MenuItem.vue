<template>
  <div>
    <el-menu-item v-if="(!item.children || item.children.length == 0)" v-show="!item.name.startsWith('blank_')" :data-item="JSON.stringify(item)" class="leaf-item">
      <svg-icon class="menu-text" :icon-class="item.icon" />
      <span class="menu-text">{{ item.title }}</span>
    </el-menu-item>
    <el-submenu v-else v-show="!item.name.startsWith('blank_')">
      <div slot="title" :data-item="JSON.stringify(item)"  class="leaf-item">
        <svg-icon class="menu-text" :icon-class="item.icon" />
        <span class="menu-text">{{ item.title }}</span>
      </div>
      <menu-item v-for="(child, index) in item.children" :index="index" :key="index" :item="child"></menu-item>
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
  mounted() {
    this.initLeafClick()
  },
  beforeDestroy() {
    document.querySelectorAll('.leaf-item').forEach(dom => {
      dom.removeEventListener('click')
    })
  },
  methods: {
    initLeafClick() {
      const _this = this
      document.querySelectorAll('.leaf-item').forEach(dom => {
        dom.addEventListener('click', function() {
          const dataItem = dom.dataset['item']
          _this.$emit('listenClick', JSON.parse(dataItem))
        })
      })
    }
  }
}
</script>
