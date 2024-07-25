<template>
  <div>
    <!-- -->
    <hite-dialog
      title="设备管控"
      :visible.sync="visible"
      width="70%"
      top="10vh"
      @close="closeDialog"
    >
      <el-tabs type="border-card">
        <el-tab-pane label="用户管理">用户管理</el-tab-pane>
        <el-tab-pane label="配置管理">配置管理</el-tab-pane>
        <el-tab-pane label="角色管理">角色管理</el-tab-pane>
        <el-tab-pane label="定时任务补偿">定时任务补偿</el-tab-pane>
      </el-tabs>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeDialog">取消</hite-button>
        <hite-button @click="confirmDialog">确认</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script>
export default {
  name: "HportalDeviceControl",

  data() {
    return {
      visible: false,
    };
  },

  mounted() {},

  methods: {
    confirmDialog() {},
    closeDialog() {
      this.visible = false;
    },
  },
};
</script>

<style lang="scss" scoped>
</style>
