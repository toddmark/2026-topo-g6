<template>
  <!-- 可折叠的右侧列表抽屉 -->
  <div
    class="drawer-container"
    :class="{ 'drawer-expanded': drawerExpanded }"
  >
    <div class="drawer-toggle" @click="toggleDrawer">
      <i
        :class="
          drawerExpanded ? 'el-icon-arrow-right' : 'el-icon-arrow-left'
        "
      ></i>
    </div>
    <div class="drawer-content" v-if="drawerExpanded">
    </div>
  </div>
</template>

<script>
export default {
  name: 'TopoDrawer',
  props: {
    drawerExpanded: {
      type: Boolean,
      default: true
    },
    deviceList: {
      type: Array,
      default: () => []
    },
    connectionList: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    toggleDrawer() {
      this.$emit('toggle-drawer');
    }
  }
};
</script>

<style lang="scss" scoped>
.drawer-container {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  height: 100%;
  z-index: 100;
  display: flex;

  &.drawer-expanded {
    width: 300px;
  }
}

.drawer-toggle {
  width: 20px;
  background-color: #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.3s;

  &:hover {
    background-color: #d0d0d0;
  }
}

.drawer-content {
  width: 280px;
  background-color: #fff;
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.15);
  overflow-y: auto;
}

.device-list,
.connection-list {
  padding: 10px;
}
</style>
