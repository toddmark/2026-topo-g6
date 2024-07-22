<template>
  <hite-dialog
    class="common-dialog compare-dialog"
    :visible.sync="dialog.visible"
    :title="dialog.title || '脚本对比'"
    width="1300px"
    top="9vh"
    @close="close"
  >
    <div class="dialog-wrapper">
      <compare
        :beforeRunning="dialog.data.beforeRunning"
        :afterRunning="dialog.data.afterRunning"
        :beforeStartup="dialog.data.beforeStartup"
      ></compare>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button @click="close">关闭</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dialog-wrapper {
  height: 700px;
}
</style>
