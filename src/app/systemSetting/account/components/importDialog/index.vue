<template>
  <hite-dialog
    class="common-dialog import-dialog"
    :visible="visible"
    :title="title"
    width="1200px"
    top="9vh"
    @close="close"
  >
    <div class="dialog-wrapper">
      <hite-static-table
        :config="tableConfig"
        :value="list"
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

::v-deep {
  .el-table__row-line-through {
    text-decoration: line-through;
  }
}
</style>
