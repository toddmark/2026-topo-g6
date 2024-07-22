<template>
  <hite-dialog
    class="common-dialog config-file-dialog"
    :visible.sync="dialog.visible"
    :title="dialog.title"
    width="65%"
    top="13vh"
    @close="close"
  >
    <div class="dialog-wrapper">
      <MonacoEditor :text="dialog.fileContent" />
    </div>
    <span slot="footer" class="dialog-footer">
      <hite-button @click="close">关闭</hite-button>
    </span>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dialog-wrapper {
  .progress-container {
    padding: 8px 16px 0;
  }
  .btns {
    padding: 8px 16px 0;
    .el-button {
      height: 30px;
      min-width: 60px !important;
      font-size: 14px;
    }
  }
  padding-bottom: 16px;
}

.config-file-dialog {
  .dialog-wrapper {
    height: 500px;
    padding: 8px;
  }
}
</style>
