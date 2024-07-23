<template>
  <hite-dialog
    class="common-dialog compare-dialog"
    :visible.sync="dialog.visible"
    title="选择文件"
    width="560px"
    top="9vh"
    @close="close"
  >
    <div class="dialog-wrapper">
      <hite-static-table
        ref="table"
        :value="data"
        :config="tableConfig"
        highlight-current-row
      />
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button @click="confirm">确定</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dialog-wrapper {
  height: 500px;
  padding: 11px 16px;
}
</style>
