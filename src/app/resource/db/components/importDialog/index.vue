<template>
  <hite-dialog
    class="common-dialog import-dialog"
    :visible.sync="dialog.visible"
    :title="dialog.title"
    width="1200px"
    top="9vh"
    @close="close"
  >
    <div class="dialog-wrapper">
      <hite-static-table
        :config="dialog.tableConfig"
        :value="dialog.list"
      ></hite-static-table>
    </div>
    <span slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button :loading="updating" @click="confirm">确定</hite-button>
    </span></hite-dialog
  >
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.import-dialog {
  .dialog-wrapper {
    padding: 8px 16px;
  }
}
</style>
