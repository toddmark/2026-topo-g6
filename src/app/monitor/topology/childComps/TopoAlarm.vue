<template>
  <div class="topo-alarm-container">
    <!-- -->
    <el-tabs tab-position="left" style="height: 300px">
      <el-tab-pane label="用户管理">用户管理</el-tab-pane>
      <el-tab-pane label="配置管理">配置管理</el-tab-pane>
      <el-tab-pane label="角色管理">角色管理</el-tab-pane>
      <el-tab-pane label="定时任务补偿">定时任务补偿</el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
export default {
  name: "TopoAlarm",
  data() {
    return {};
  },

  mounted() {},

  methods: {},
};
</script>

<style lang="scss" scoped>
.topo-alarm-container {
  position: relative;
  background: var(--basic-bg-color);
  z-index: 1;
  border-top: 1px solid var(--leftside-body-border-color);
  width: 100%;
}
</style>
