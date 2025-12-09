<template>
  <!-- 可折叠的右侧列表抽屉 -->
  <div class="drawer-container" :class="{ 'drawer-expanded': drawerExpanded }">
    <div class="drawer-toggle">
      <svg-icon
        :icon-class="switchIcon"
        :key="switchIcon"
        style="width: 10px; height: 120px; margin-left: -10px"
        @click="toggleDrawer"
      />
    </div>
    <div class="drawer-content" v-if="drawerExpanded">
      <drawer-list></drawer-list>
    </div>
  </div>
</template>

<script>
import DrawerList from './drawerList/index.vue';

export default {
  name: "TopoDrawer",
  components: {
    DrawerList
  },
  props: {
    drawerExpanded: {
      type: Boolean,
      default: true,
    },
    deviceList: {
      type: Array,
      default: () => [],
    },
    connectionList: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    switchIcon() {
      return (
        (this.drawerExpanded ? "to-left" : "to-right") +
        (this.$$theme === "light" ? "-light" : "-dark")
      );
    },
  },
  methods: {
    toggleDrawer() {
      this.$emit("toggle-drawer");
    },
  },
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

}

.drawer-toggle {
  rotate: 180deg;
  width: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s;
  svg {
    cursor: pointer;
  }
}

.drawer-content {
  width: 500px;
  background-color: #fff;
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.15);
  overflow-y: auto;
}

.device-list,
.connection-list {
  padding: 10px;
}
</style>
